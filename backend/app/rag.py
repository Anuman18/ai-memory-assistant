from pypdf import PdfReader
from langchain.text_splitter import RecursiveCharacterTextSplitter

from app.vector_store import get_user_collection

import uuid


def extract_pdf_text(pdf_path):

    reader = PdfReader(pdf_path)

    text = ""

    for page in reader.pages:

        text += page.extract_text()

    return text


def create_chunks(text):

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=100
    )

    chunks = splitter.split_text(text)

    return chunks


def store_pdf_embeddings(user_id, chunks):

    collection = get_user_collection(user_id)

    for chunk in chunks:

        collection.add(
            documents=[chunk],
            ids=[str(uuid.uuid4())]
        )


def process_pdf(user_id, pdf_path):

    text = extract_pdf_text(pdf_path)

    chunks = create_chunks(text)

    store_pdf_embeddings(user_id, chunks)