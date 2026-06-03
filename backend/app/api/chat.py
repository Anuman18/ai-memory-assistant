from fastapi import APIRouter
from fastapi import Header
from fastapi.responses import StreamingResponse

from app.db.database import SessionLocal

from app.db.models import (
    Conversation,
    Message,
    Memory
)

from app.vector_store import (
    save_memory,
    search_memory
)

from app.core.security import verify_token

from app.services.llm_service import (
    generate_chat_response,
    generate_streaming_response
)

from pydantic import BaseModel

import json

router = APIRouter()


class ChatRequest(BaseModel):
    conversation_id: str
    message: str


@router.post("/chat")
def chat(
    req: ChatRequest,
    authorization: str = Header(...)
):

    token = authorization.split(" ")[1]

    payload = verify_token(token)

    user_id = payload["user_id"]

    db = SessionLocal()

    conversation = db.query(Conversation).filter(
        Conversation.id == req.conversation_id
    ).first()

    if not conversation:

        conversation = Conversation(
            id=req.conversation_id,
            user_id=user_id,
            title=req.message[:30]
        )

        db.add(conversation)
        db.commit()

    user_message = Message(
        conversation_id=req.conversation_id,
        role="user",
        content=req.message
    )

    db.add(user_message)
    db.commit()

    messages = (
        db.query(Message)
        .filter(Message.conversation_id == req.conversation_id)
        .order_by(Message.created_at.asc())
        .all()
    )

    memory_results = search_memory(
        user_id,
        req.message
    )

    retrieved_context = ""

    try:

        retrieved_docs = memory_results["documents"][0]

        retrieved_context = "\n".join(retrieved_docs)

    except:
        pass

    conversation_context = []

    conversation_context.append({
        "role": "system",
        "content": f"""
        You are a memory-aware AI assistant.

        Relevant Memory & PDF Context:
        {retrieved_context}

        Use this context while replying.
        """
    })

    for msg in messages:

        conversation_context.append({
            "role": msg.role,
            "content": msg.content
        })

    ai_reply = generate_chat_response(
        conversation_context
    )

    assistant_message = Message(
        conversation_id=req.conversation_id,
        role="assistant",
        content=ai_reply
    )

    db.add(assistant_message)
    db.commit()

    memory_prompt = f"""
    Extract important long-term memories.

    Message:
    "{req.message}"

    Return JSON array only.
    """

    memory_response = generate_chat_response([
        {
            "role": "user",
            "content": memory_prompt
        }
    ])

    try:

        extracted_memories = json.loads(
            memory_response
        )

        for mem in extracted_memories:

            if mem["importance_score"] >= 0.7:

                memory = Memory(
                    user_id=user_id,
                    memory_text=mem["memory_text"],
                    memory_type=mem["memory_type"],
                    importance_score=mem["importance_score"]
                )

                db.add(memory)

                save_memory(
                    user_id,
                    mem["memory_text"]
                )

        db.commit()

    except:
        pass

    return {
        "reply": ai_reply
    }


@router.post("/chat-stream")
def chat_stream(
    req: ChatRequest,
    authorization: str = Header(None)
):

    if not authorization:

        return {
            "error": "Authorization header missing"
        }

    parts = authorization.split(" ")

    if len(parts) < 2:

        return {
            "error": "Invalid token format"
        }

    token = parts[1]

    payload = verify_token(token)

    user_id = payload["user_id"]

    db = SessionLocal()

    messages = (
        db.query(Message)
        .filter(Message.conversation_id == req.conversation_id)
        .order_by(Message.created_at.asc())
        .all()
    )

    conversation_context = []

    for msg in messages:

        conversation_context.append({
            "role": msg.role,
            "content": msg.content
        })

    stream = generate_streaming_response(
        conversation_context
    )

    def generate():

        full_reply = ""

        for chunk in stream:

            content = chunk.choices[0].delta.content

            if content:

                full_reply += content

                yield content

        assistant_message = Message(
            conversation_id=req.conversation_id,
            role="assistant",
            content=full_reply
        )

        db.add(assistant_message)
        db.commit()

    return StreamingResponse(
        generate(),
        media_type="text/plain"
    )