import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { PineconeStore } from "@langchain/pinecone";
import { Pinecone as PineconeClient } from "@pinecone-database/pinecone";

const embeddings = new HuggingFaceTransformersEmbeddings({
  model: "Xenova/all-MiniLM-L6-v2", // Free local model - 384 dimensions
  dimensions: 384,
});

let _cachedVectorStore = null;

export async function getVectorStore() {
  if (_cachedVectorStore) return _cachedVectorStore;

  const hasPinecone = process.env.PINECONE_API_KEY && process.env.PINECONE_INDEX_NAME;
  if (!hasPinecone) {
    console.warn("Pinecone not configured (PINECONE_API_KEY or PINECONE_INDEX_NAME missing). Using dummy vector store.");
    _cachedVectorStore = {
      similaritySearch: async () => [],
      addDocuments: async () => {},
    };
    return _cachedVectorStore;
  }

  // Initialize real Pinecone-backed store
  const pinecone = new PineconeClient();
  const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME);
  _cachedVectorStore = await PineconeStore.fromExistingIndex(embeddings, {
    pineconeIndex,
    maxConcurrency: 5,
  });
  return _cachedVectorStore;
}

export async function indexTheDocument(filePath) {
  const loader = new PDFLoader(filePath, { splitPages: false });
  const doc = await loader.load();
  console.log("Loaded document:", doc[0].pageContent);

  const textsplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 100,
  });
  const texts = await textsplitter.splitText(doc[0].pageContent);
  const documents = texts.map((chunk) => ({
    pageContent: chunk,
    metadata: doc[0].metadata,
  }));

  const vectorStore = await getVectorStore();
  await vectorStore.addDocuments(documents);
}
