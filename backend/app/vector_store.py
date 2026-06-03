import chromadb
import uuid

client = chromadb.PersistentClient(path="./vector_db")


def get_user_collection(user_id):

    return client.get_or_create_collection(
        name=f"user_{user_id}"
    )


def save_memory(user_id, memory_text):

    collection = get_user_collection(user_id)

    results = collection.query(
        query_texts=[memory_text],
        n_results=1
    )

    existing_docs = []

    try:
        existing_docs = results["documents"][0]
    except:
        pass

    if existing_docs:

        existing_memory = existing_docs[0]

        if existing_memory.lower() == memory_text.lower():
            return

    collection.add(
        documents=[memory_text],
        ids=[str(uuid.uuid4())]
    )


def search_memory(user_id, query):

    collection = get_user_collection(user_id)

    results = collection.query(
        query_texts=[query],
        n_results=5
    )

    return results