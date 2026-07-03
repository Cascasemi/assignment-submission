const BASE_ID = import.meta.env.VITE_AIRTABLE_BASE_ID
const TOKEN = import.meta.env.VITE_AIRTABLE_TOKEN

const API_URL = `https://api.airtable.com/v0/${BASE_ID}`
const CONTENT_API_URL = `https://content.airtable.com/v0/${BASE_ID}`

const ASSIGNMENTS_TABLE = 'Assignments'
const SUBMISSIONS_TABLE = 'Submissions'

function authHeaders(extra = {}) {
  return {
    Authorization: `Bearer ${TOKEN}`,
    ...extra,
  }
}

async function handleResponse(res) {
  if (!res.ok) {
    let message = `Airtable request failed (${res.status})`
    try {
      const body = await res.json()
      if (body?.error?.message) message = body.error.message
      else if (typeof body?.error === 'string') message = body.error
    } catch {
      // response body wasn't JSON; keep the default message
    }
    throw new Error(message)
  }
  return res.json()
}

function mapAssignmentRecord(record) {
  return {
    id: record.id,
    name: record.fields['Assignment Name'] ?? 'Untitled assignment',
    deadline: record.fields['Deadline'] ? new Date(record.fields['Deadline']) : null,
  }
}

export async function fetchAllAssignments() {
  const records = []
  let offset

  do {
    const url = new URL(`${API_URL}/${encodeURIComponent(ASSIGNMENTS_TABLE)}`)
    if (offset) url.searchParams.set('offset', offset)

    const res = await fetch(url.toString(), { headers: authHeaders() })
    const data = await handleResponse(res)
    records.push(...data.records)
    offset = data.offset
  } while (offset)

  return records.map(mapAssignmentRecord)
}

/** Assignments whose deadline (date + time) has not yet passed, soonest first. */
export async function fetchOpenAssignments() {
  const all = await fetchAllAssignments()
  const now = Date.now()
  return all
    .filter((assignment) => assignment.deadline && assignment.deadline.getTime() > now)
    .sort((a, b) => a.deadline - b.deadline)
}

export async function fetchAssignmentById(id) {
  const res = await fetch(`${API_URL}/${encodeURIComponent(ASSIGNMENTS_TABLE)}/${id}`, {
    headers: authHeaders(),
  })
  const data = await handleResponse(res)
  return mapAssignmentRecord(data)
}

/** Re-checks a single assignment's deadline right before submitting. */
export async function isAssignmentStillOpen(id) {
  const assignment = await fetchAssignmentById(id)
  return Boolean(assignment.deadline && assignment.deadline.getTime() > Date.now())
}

export async function createSubmissionRecord({ studentName, indexNumber, section, assignmentId }) {
  const res = await fetch(`${API_URL}/${encodeURIComponent(SUBMISSIONS_TABLE)}`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      fields: {
        'Student Name': studentName,
        'Index Number': indexNumber,
        Section: section,
        Assignment: [assignmentId],
      },
    }),
  })
  const data = await handleResponse(res)
  return data.id
}

/** Best-effort cleanup so a failed attachment upload doesn't leave an orphan record behind. */
export async function deleteSubmissionRecord(recordId) {
  try {
    await fetch(`${API_URL}/${encodeURIComponent(SUBMISSIONS_TABLE)}/${recordId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    })
  } catch {
    // Ignore: cleanup is best-effort, original error is what matters to the caller.
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(new Error('Could not read the selected file.'))
    reader.readAsDataURL(file)
  })
}

export async function uploadSubmissionAttachment(recordId, file) {
  const base64 = await fileToBase64(file)
  const res = await fetch(`${CONTENT_API_URL}/${recordId}/Document/uploadAttachment`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      contentType: file.type || 'application/octet-stream',
      file: base64,
      filename: file.name,
    }),
  })
  return handleResponse(res)
}

/**
 * Creates the submission record and attaches the file. If the attachment
 * upload fails, the record is deleted so a retry doesn't leave a submission
 * with no document attached.
 */
export async function submitAssignment({ studentName, indexNumber, section, assignmentId, file }) {
  const recordId = await createSubmissionRecord({ studentName, indexNumber, section, assignmentId })

  try {
    await uploadSubmissionAttachment(recordId, file)
  } catch (err) {
    await deleteSubmissionRecord(recordId)
    throw err
  }

  return recordId
}
