export interface FileMetadata {
  name: string
  contentType: string
  size: number
}

export interface CreateUploadSessionRequest {
  email: string
  startFile: FileMetadata
  endFile: FileMetadata
}

export interface PresignedPost {
  url: string
  fields: Record<string, string>
}

export interface UploadedFileInfo {
  key: string
  upload: PresignedPost
}

export interface CreateUploadSessionResponse {
  uploadId: string
  start: UploadedFileInfo
  end: UploadedFileInfo
}

export interface SubmitJobResponse {
  jobId: string
  status: string
}

export interface StatsResponse {
  visits: number
  submissions: number
}
