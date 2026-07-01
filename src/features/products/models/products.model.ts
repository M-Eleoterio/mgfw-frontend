import {
  defineModel,
  type FieldBoolean,
  type FieldDate,
  type FieldString,
  type FieldUpload,
  type ModelConfig,
} from "@/lib/fw"

interface ProductModel extends ModelConfig {
  fields: {
    name: FieldString
    category: FieldString
    startDate: FieldDate
    isActive: FieldBoolean
    cover: FieldUpload
    uuid: FieldString
  }
}

export const ProductsModel = defineModel<ProductModel>({
  label: "Produtos",
  description: "Cadastro genérico de produtos do sistema.",
  route: "products",
  api: {
    route: "products",
    idField: "id",
    auth: "inherit",
  },
  settings: {
    create: true,
    edit: true,
    delete: true,
  },
  fields: {
    name: {
      label: "Nome",
      type: "string",
      config: {
        require: true,
        edit: true,
        list: true,
        filter: false,
        size: 6,
        search: true,
      },
    },
    category: {
      label: "Categoria",
      type: "string",
      config: {
        require: true,
        edit: true,
        list: true,
        filter: true,
        size: 3,
        search: true,
      },
    },
    startDate: {
      label: "Data de cadastro",
      type: "date",
      config: {
        require: true,
        edit: true,
        list: true,
        filter: true,
        size: 3,
      },
    },
    isActive: {
      label: "Status",
      type: "boolean",
      config: {
        require: false,
        edit: true,
        list: true,
        filter: true,
        size: 6,
        default: true,
        labelTrue: "Ativo",
        labelFalse: "Inativo",
        description: "Define se o produto está disponível no sistema.",
      },
    },
    cover: {
      label: "Arquivo",
      type: "upload",
      config: {
        require: false,
        edit: true,
        list: true,
        filter: false,
        size: 6,
        accept: [".png", ".jpg", ".jpeg", ".pdf"],
        maxSizeMb: 5,
      },
    },
    uuid: {
      label: "UUID",
      type: "string",
      config: {
        require: false,
        edit: false,
        list: false,
        filter: false,
        size: 12,
        search: false,
      },
    },
  },
})
