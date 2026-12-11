# Database Schema

## User
- `_id`: ObjectId
- `name`: string
- `email`: string (unique, lowercase)
- `password`: bcrypt hash
- `role`: `hr` or `employee`
- timestamps

## Employee
- `_id`: ObjectId
- `userId`: reference to User
- `employeeCode`: string (unique)
- `department`: string
- `designation`: string
- `joiningDate`: date
- timestamps

## OnboardingTask
- `_id`: ObjectId
- `employeeId`: reference to Employee
- `title`: string
- `description`: string
- `status`: `pending`, `in_progress`, `completed`
- `dueDate`: date
- timestamps

## Resource
- `_id`: ObjectId
- `title`: string
- `category`: string
- `fileUrl`: string
- `uploadedBy`: reference to User

## RAG document/chunks
Document metadata and chunk vectors are stored in Pinecone (with source, page, and document identifiers in metadata). MongoDB can be used for upload metadata if document upload is added.

## Relationships
- User 1:0..1 Employee
- Employee 1:N OnboardingTask
- User (HR) 1:N Resource
- Handbook Document 1:N vector chunks
