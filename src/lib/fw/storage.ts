"use client"

export interface CrudRecord {
  id?: string | number
  createdAt?: string
  updatedAt?: string
  [key: string]: unknown
}
