import { S3Client } from "@aws-sdk/client-s3"
import dotenv from "dotenv"

dotenv.config()

function requiredEnv(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`Missing required environment variable: ${name}`)
  return value
}

const accountIdOrEndpoint = requiredEnv("R2_ACCOUNT_ID").trim()
const accessKeyId = requiredEnv("R2_ACCESS_KEY_ID")
const secretAccessKey = requiredEnv("R2_SECRET_ACCESS_KEY")

export const R2_BUCKET = requiredEnv("R2_BUCKET_NAME")
export const R2_PUBLIC_URL = requiredEnv("R2_PUBLIC_URL").replace(/\/+$/, "")

const endpointValue = /^https?:\/\//i.test(accountIdOrEndpoint)
  ? accountIdOrEndpoint
  : `https://${accountIdOrEndpoint}.r2.cloudflarestorage.com`
let endpoint: URL

try {
  endpoint = new URL(endpointValue)
} catch {
  throw new Error(
    "Invalid R2_ACCOUNT_ID: provide a Cloudflare account ID or HTTPS R2 endpoint URL"
  )
}

if (endpoint.protocol !== "https:" || !endpoint.hostname) {
  throw new Error(
    "Invalid R2_ACCOUNT_ID: provide a Cloudflare account ID or HTTPS R2 endpoint URL"
  )
}

export const r2 = new S3Client({
  region: "auto",
  endpoint: endpoint.origin,
  credentials: { accessKeyId, secretAccessKey },
})