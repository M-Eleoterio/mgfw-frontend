"use client"

import { z } from "zod"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { CrudRecord } from "@/lib/fw/storage"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { cn } from "@/lib/utils"
import {
  extractListPayload,
  requestJson,
  resolveTemplatePath,
  type ModelApiConfig,
  type RouteParams,
} from "@/lib/fw/api"

type BaseFieldConfig = {
  require: boolean
  edit: boolean
  list: boolean
  filter: boolean
  size: number
  search?: boolean
  default?: boolean | string
  description?: string
}

export interface UploadedAsset {
  name: string
  size: number
  type: string
  url: string
}

export type FieldString = {
  label: string
  type: "string"
  config: BaseFieldConfig
}

export type FieldBoolean = {
  label: string
  type: "boolean"
  config: BaseFieldConfig & {
    labelTrue?: string
    labelFalse?: string
  }
}

export type FieldDate = {
  label: string
  type: "date"
  config: BaseFieldConfig
}

export type FieldUpload = {
  label: string
  type: "upload"
  config: BaseFieldConfig & {
    accept: string[]
    maxSizeMb: number
  }
}

export type ModelField = FieldString | FieldBoolean | FieldDate | FieldUpload

export interface ModelConfig {
  label: string
  description: string
  route: string
  api?: ModelApiConfig
  settings: {
    create: boolean
    edit: boolean
    delete: boolean
  }
  fields: Record<string, ModelField>
}

const colSpanClass = {
  1: "md:col-span-1",
  2: "md:col-span-2",
  3: "md:col-span-3",
  4: "md:col-span-4",
  5: "md:col-span-5",
  6: "md:col-span-6",
  7: "md:col-span-7",
  8: "md:col-span-8",
  9: "md:col-span-9",
  10: "md:col-span-10",
  11: "md:col-span-11",
  12: "md:col-span-12",
} as const

export function defineModel<T extends ModelConfig>(config: T) {
  return config
}

export function buildModelSchema(model: ModelConfig) {
  const shape = Object.fromEntries(
    Object.entries(model.fields).map(([key, field]) => {
      if (field.type === "boolean") {
        return [key, z.boolean().default(Boolean(field.config.default))]
      }

      if (field.type === "upload") {
        const schema = z
          .object({
            name: z.string(),
            size: z.number(),
            type: z.string(),
            url: z.string(),
          })
          .nullable()

        return [
          key,
          field.config.require ? schema.refine(Boolean, "Arquivo obrigatório") : schema.optional(),
        ]
      }

      const schema = z.string()
      return [
        key,
        field.config.require
          ? schema.min(1, `${field.label} é obrigatório`)
          : schema.optional().default(""),
      ]
    })
  )

  return z.object(shape)
}

function fieldDefault(field: ModelField) {
  if (field.type === "boolean") {
    return Boolean(field.config.default)
  }
  if (field.type === "upload") {
    return null
  }
  return ""
}

function modelDefaults(model: ModelConfig, record?: CrudRecord | null) {
  return Object.fromEntries(
    Object.entries(model.fields).map(([key, field]) => [key, record?.[key] ?? fieldDefault(field)])
  )
}

function singularLabel(label: string) {
  return label.endsWith("s") ? label.slice(0, -1) : label
}

function collectionRoute(model: ModelConfig, params: RouteParams) {
  const template = model.api?.route ?? model.route.replace(/\[([^\]]+)\]/g, ":$1")
  return resolveTemplatePath(template, params)
}

function recordId(model: ModelConfig, record: CrudRecord | null | undefined) {
  const key = model.api?.idField ?? "id"
  const value = record?.[key]
  return value === undefined || value === null || value === "" ? null : String(value)
}

async function uploadAsset(file: File, field: FieldUpload) {
  const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`
  if (!field.config.accept.includes(extension)) {
    throw new Error(`Tipos permitidos: ${field.config.accept.join(", ")}`)
  }

  const maxBytes = field.config.maxSizeMb * 1024 * 1024
  if (file.size > maxBytes) {
    throw new Error(`Tamanho máximo: ${field.config.maxSizeMb}MB`)
  }

  const formData = new FormData()
  formData.append("file", file)

  const response = await fetch("/api/uploads", {
    method: "POST",
    body: formData,
  })

  if (!response.ok) {
    throw new Error("Falha ao enviar arquivo")
  }

  return (await response.json()) as UploadedAsset
}

export function useCrudCollection(model: ModelConfig, params: RouteParams = {}) {
  const [records, setRecords] = useState<CrudRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const paramsKey = JSON.stringify(params)

  const refresh = async () => {
    setLoading(true)
    setError(null)
    try {
      const payload = await requestJson<unknown>(
        collectionRoute(model, params),
        { method: "GET" },
        model.api?.auth
      )
      setRecords(extractListPayload(payload))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Falha ao carregar dados")
      setRecords([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [model.route, model.api?.route, paramsKey])

  return {
    records,
    loading,
    error,
    refresh,
    async create(values: Record<string, unknown>) {
      await requestJson(
        collectionRoute(model, params),
        {
          method: "POST",
          body: JSON.stringify(values),
        },
        model.api?.auth
      )
      await refresh()
    },
    async update(id: string, values: Record<string, unknown>) {
      await requestJson(
        `${collectionRoute(model, params)}/${id}`,
        {
          method: "PUT",
          body: JSON.stringify(values),
        },
        model.api?.auth
      )
      await refresh()
    },
    async remove(id: string) {
      await requestJson(
        `${collectionRoute(model, params)}/${id}`,
        {
          method: "DELETE",
        },
        model.api?.auth
      )
      await refresh()
    },
  }
}

export function CrudListPage({
  model,
  records,
  onCreate,
  onEdit,
  onDelete,
  loading = false,
  error = null,
  children,
}: {
  model: ModelConfig
  records: CrudRecord[]
  onCreate: () => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
  loading?: boolean
  error?: string | null
  children?: ReactNode
}) {
  const [search, setSearch] = useState("")
  const searchableFields = useMemo(
    () =>
      Object.entries(model.fields)
        .filter(([, field]) => field.config.search)
        .map(([key]) => key),
    [model.fields]
  )
  const listFields = Object.entries(model.fields).filter(([, field]) => field.config.list)

  const filteredRecords = useMemo(() => {
    if (!search.trim() || searchableFields.length === 0) {
      return records
    }

    const term = search.toLowerCase()
    return records.filter((record) =>
      searchableFields.some((field) =>
        String(record[field] ?? "")
          .toLowerCase()
          .includes(term)
      )
    )
  }, [records, search, searchableFields])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{model.label}</h1>
          <p className="text-sm text-muted-foreground">{model.description}</p>
        </div>
        {model.settings.create && (
          <Button onClick={onCreate}>+ Adicionar {singularLabel(model.label)}</Button>
        )}
      </div>

      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Listagem</CardTitle>
          <Input
            className="sm:max-w-xs"
            placeholder="Buscar registros"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </CardHeader>
        <CardContent className="space-y-4">
          {children}
          {error ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          ) : null}
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-muted/60 text-left">
                <tr>
                  {listFields.map(([fieldKey, field]) => (
                    <th key={fieldKey} className="px-4 py-3 font-medium">
                      {field.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={listFields.length + 1}
                      className="px-4 py-10 text-center text-muted-foreground"
                    >
                      Carregando registros...
                    </td>
                  </tr>
                ) : filteredRecords.length === 0 ? (
                  <tr>
                    <td
                      colSpan={listFields.length + 1}
                      className="px-4 py-10 text-center text-muted-foreground"
                    >
                      Nenhum registro encontrado.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record, index) => {
                    const currentId = recordId(model, record)

                    return (
                      <tr key={currentId ?? `${model.route}-${index}`} className="border-t">
                        {listFields.map(([fieldKey, field]) => (
                          <td key={fieldKey} className="px-4 py-3">
                            {renderFieldValue(field, record[fieldKey])}
                          </td>
                        ))}
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            {model.settings.edit && (
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={!currentId}
                                onClick={() => {
                                  if (currentId) {
                                    onEdit(currentId)
                                  }
                                }}
                              >
                                Editar
                              </Button>
                            )}
                            {model.settings.delete && (
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={!currentId}
                                onClick={() => {
                                  if (currentId) {
                                    onDelete(currentId)
                                  }
                                }}
                              >
                                Excluir
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function renderFieldValue(field: ModelField, value: unknown) {
  if (field.type === "boolean") {
    return value ? field.config.labelTrue ?? "Sim" : field.config.labelFalse ?? "Não"
  }

  if (field.type === "date") {
    return value ? new Date(String(value)).toLocaleDateString("pt-BR") : "-"
  }

  if (field.type === "upload") {
    const asset = value as UploadedAsset | null | undefined
    if (!asset) {
      return "-"
    }

    return (
      <a className="text-primary underline" href={asset.url} target="_blank" rel="noreferrer">
        {asset.name}
      </a>
    )
  }

  return String(value ?? "-")
}

function CrudForm({
  model,
  record,
  onSubmit,
  children,
}: {
  model: ModelConfig
  record?: CrudRecord | null
  onSubmit: (values: Record<string, unknown>) => void
  children?: ReactNode
}) {
  const schema = useMemo(() => buildModelSchema(model), [model])
  const [uploadingField, setUploadingField] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: modelDefaults(model, record),
  })

  useEffect(() => {
    form.reset(modelDefaults(model, record))
  }, [form, model, record])

  const editableFields = Object.entries(model.fields).filter(([, field]) => field.config.edit)

  return (
    <form
      className="space-y-6"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values)
        form.reset(modelDefaults(model))
      })}
    >
      <div className="grid grid-cols-12 gap-4">
        {editableFields.map(([fieldKey, field]) => (
          <div
            key={fieldKey}
            className={cn(
              "col-span-12",
              colSpanClass[Math.min(field.config.size, 12) as keyof typeof colSpanClass]
            )}
          >
            <Label htmlFor={fieldKey}>{field.label}</Label>
            <div className="mt-2">
              {field.type === "string" && (
                <Input id={fieldKey} {...form.register(fieldKey)} />
              )}

              {field.type === "date" && (
                <Input id={fieldKey} type="date" {...form.register(fieldKey)} />
              )}

              {field.type === "boolean" && (
                <label className="flex min-h-9 items-center gap-3 rounded-md border px-3">
                  <input
                    type="checkbox"
                    checked={Boolean(form.watch(fieldKey))}
                    onChange={(event) => form.setValue(fieldKey, event.target.checked)}
                  />
                  <span>{field.config.description ?? field.label}</span>
                </label>
              )}

              {field.type === "upload" && (
                <div className="space-y-2">
                  <Input
                    id={fieldKey}
                    type="file"
                    accept={field.config.accept.join(",")}
                    disabled={uploadingField === fieldKey}
                    onChange={async (event) => {
                      const file = event.target.files?.[0]
                      if (!file) {
                        return
                      }

                      setUploadError(null)
                      setUploadingField(fieldKey)
                      try {
                        const asset = await uploadAsset(file, field)
                        form.setValue(fieldKey, asset)
                      } catch (error) {
                        setUploadError(
                          error instanceof Error ? error.message : "Falha no upload"
                        )
                      } finally {
                        setUploadingField(null)
                      }
                    }}
                  />
                  {form.watch(fieldKey) ? (
                    <a
                      className="text-sm text-primary underline"
                      href={(form.watch(fieldKey) as UploadedAsset).url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {(form.watch(fieldKey) as UploadedAsset).name}
                    </a>
                  ) : null}
                </div>
              )}
            </div>
            {form.formState.errors[fieldKey] ? (
              <p className="mt-2 text-sm text-destructive">
                {String(form.formState.errors[fieldKey]?.message ?? "")}
              </p>
            ) : null}
          </div>
        ))}
      </div>

      {uploadError ? <p className="text-sm text-destructive">{uploadError}</p> : null}
      {children}
      <div className="flex justify-end">
        <Button type="submit">Salvar</Button>
      </div>
    </form>
  )
}

function CrudModal({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}

export function CrudCreatePage({
  model,
  open,
  onOpenChange,
  onSubmit,
  children,
}: {
  model: ModelConfig
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: Record<string, unknown>) => Promise<void> | void
  children?: ReactNode
}) {
  return (
    <CrudModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Novo ${model.label.slice(0, -1) || model.label}`}
      description={model.description}
    >
      <CrudForm
        model={model}
        onSubmit={(values) => {
          onSubmit(values)
          onOpenChange(false)
        }}
      >
        {children}
      </CrudForm>
    </CrudModal>
  )
}

export function CrudEditPage({
  model,
  open,
  onOpenChange,
  record,
  onSubmit,
  children,
}: {
  model: ModelConfig
  open: boolean
  onOpenChange: (open: boolean) => void
  record: CrudRecord | null
  onSubmit: (values: Record<string, unknown>) => Promise<void> | void
  children?: ReactNode
}) {
  return (
    <CrudModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Editar ${model.label.slice(0, -1) || model.label}`}
      description={model.description}
    >
      <CrudForm
        model={model}
        record={record}
        onSubmit={(values) => {
          onSubmit(values)
          onOpenChange(false)
        }}
      >
        {children}
      </CrudForm>
    </CrudModal>
  )
}

export function CrudFeatureShell({
  model,
  params = {},
  list,
  create,
  edit,
}: {
  model: ModelConfig
  params?: RouteParams
  list: (props: {
    records: CrudRecord[]
    loading: boolean
    error: string | null
    onCreate: () => void
    onEdit: (id: string) => void
    onDelete: (id: string) => Promise<void>
  }) => ReactNode
  create: (props: {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSubmit: (values: Record<string, unknown>) => Promise<void>
  }) => ReactNode
  edit: (props: {
    open: boolean
    onOpenChange: (open: boolean) => void
    record: CrudRecord | null
    onSubmit: (values: Record<string, unknown>) => Promise<void>
  }) => ReactNode
}) {
  const {
    records,
    loading,
    error,
    create: createRecord,
    update,
    remove,
  } = useCrudCollection(model, params)
  const [createOpen, setCreateOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const editingRecord = records.find((record) => recordId(model, record) === editingId) ?? null

  return (
    <>
      {list({
        records,
        loading,
        error,
        onCreate: () => setCreateOpen(true),
        onEdit: setEditingId,
        onDelete: remove,
      })}
      {create({
        open: createOpen,
        onOpenChange: setCreateOpen,
        onSubmit: async (values) => {
          await createRecord(values)
        },
      })}
      {edit({
        open: Boolean(editingId),
        onOpenChange: (open) => {
          if (!open) {
            setEditingId(null)
          }
        },
        record: editingRecord,
        onSubmit: async (values) => {
          if (editingId) {
            await update(editingId, values)
          }
        },
      })}
    </>
  )
}
