import { Pinecone } from '@pinecone-database/pinecone'

export const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
})

export const INDEX_NAME = process.env.PINECONE_INDEX || 'workflow-ai-agent'

// Configuration for RAG
export const RAG_CONFIG = {
  CHUNK_SIZE: 512,
  CHUNK_OVERLAP: 50,
  TOP_K: 5,
  EMBEDDING_MODEL: 'text-embedding-3-small',
}
