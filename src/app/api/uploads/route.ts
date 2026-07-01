import { mkdir, writeFile } from "fs/promises"
import path from "path"
import { randomUUID } from "crypto"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const formData = await request.formData()
  const file = formData.get("file")

  if (!(file instanceof File)) {
    return NextResponse.json({ message: "Arquivo inválido" }, { status: 400 })
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const extension = file.name.includes(".") ? `.${file.name.split(".").pop()}` : ""
  const fileName = `${randomUUID()}${extension}`
  const targetDir = path.join(process.cwd(), "public", "assets", "uploads")

  await mkdir(targetDir, { recursive: true })
  await writeFile(path.join(targetDir, fileName), buffer)

  return NextResponse.json({
    name: file.name,
    size: file.size,
    type: file.type,
    url: `/assets/uploads/${fileName}`,
  })
}
