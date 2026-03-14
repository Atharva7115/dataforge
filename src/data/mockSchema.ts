export interface Column {
  name: string;
  type: string;
  isPK?: boolean;
  isFK?: boolean;
  references?: { table: string; column: string };
}

export interface TableNode {
  id: string;
  name: string;
  columns: Column[];
  position: [number, number, number];
  isDerived?: boolean;
  derivedFrom?: string[];
  derivedSQL?: string;
  tableType: "fact" | "dimension";
  metadata?: {
    rows: number;
    lastUpdated: string;
    source: string;
  };
}

export interface Relationship {
  id: string;
  from: { table: string; column: string };
  to: { table: string; column: string };
  cardinality: "1:N" | "1:1" | "N:N";
  joinType: string;
  type: "fk" | "lineage";
}

export const mockTables: TableNode[] = [
  {
    id: "dim_customer",
    name: "dim_customer",
    tableType: "dimension",
    metadata: { rows: 15234, lastUpdated: "Today", source: "ETL_CUSTOMERS" },
    columns: [
      { name: "customer_id", type: "INT", isPK: true },
      { name: "name", type: "VARCHAR(100)" },
      { name: "email", type: "VARCHAR(255)" },
      { name: "city", type: "VARCHAR(50)" },
      { name: "created_at", type: "TIMESTAMP" },
    ],
    position: [-80, 0, 0],
  },
  {
    id: "dim_product",
    name: "dim_product",
    tableType: "dimension",
    metadata: { rows: 5420, lastUpdated: "Yesterday", source: "SAP_S4" },
    columns: [
      { name: "product_id", type: "INT", isPK: true },
      { name: "name", type: "VARCHAR(100)" },
      { name: "price", type: "DECIMAL(10,2)" },
      { name: "category", type: "VARCHAR(50)" },
    ],
    position: [80, 50, 0],
  },
  {
    id: "dim_date",
    name: "dim_date",
    tableType: "dimension",
    metadata: { rows: 3650, lastUpdated: "A week ago", source: "DATE_GEN" },
    columns: [
      { name: "date_id", type: "INT", isPK: true },
      { name: "date", type: "DATE" },
      { name: "month", type: "INT" },
      { name: "year", type: "INT" },
    ],
    position: [80, -50, 0],
  },
  {
    id: "fact_sales",
    name: "fact_sales",
    tableType: "fact",
    metadata: { rows: 1250340, lastUpdated: "Today", source: "STORE_DB" },
    columns: [
      { name: "sale_id", type: "INT", isPK: true },
      { name: "customer_id", type: "INT", isFK: true, references: { table: "dim_customer", column: "customer_id" } },
      { name: "product_id", type: "INT", isFK: true, references: { table: "dim_product", column: "product_id" } },
      { name: "date_id", type: "INT", isFK: true, references: { table: "dim_date", column: "date_id" } },
      { name: "amount", type: "DECIMAL(10,2)" },
      { name: "quantity", type: "INT" },
      { name: "discount", type: "DECIMAL(5,2)" },
    ],
    position: [0, 0, 0],
  },
];

export const mockRelationships: Relationship[] = [
  {
    id: "sales-customer",
    from: { table: "fact_sales", column: "customer_id" },
    to: { table: "dim_customer", column: "customer_id" },
    cardinality: "1:N",
    joinType: "Many-to-One",
    type: "fk",
  },
  {
    id: "sales-product",
    from: { table: "fact_sales", column: "product_id" },
    to: { table: "dim_product", column: "product_id" },
    cardinality: "1:N",
    joinType: "Many-to-One",
    type: "fk",
  },
  {
    id: "sales-date",
    from: { table: "fact_sales", column: "date_id" },
    to: { table: "dim_date", column: "date_id" },
    cardinality: "1:N",
    joinType: "Many-to-One",
    type: "fk",
  },
];

export const graphData = {
  nodes: [
    { id: "dim_customer", type: "table" },
    { id: "dim_product", type: "table" },
    { id: "dim_date", type: "table" },
    { id: "fact_sales", type: "table" }
  ],
  links: [
    { source: "fact_sales", target: "dim_customer", label: "1:N", from: { column: "customer_id" }, to: { column: "customer_id" }, join: "fact_sales.customer_id = dim_customer.customer_id" },
    { source: "fact_sales", target: "dim_product", label: "1:N", from: { column: "product_id" }, to: { column: "product_id" }, join: "fact_sales.product_id = dim_product.product_id" },
    { source: "fact_sales", target: "dim_date", label: "1:N", from: { column: "date_id" }, to: { column: "date_id" }, join: "fact_sales.date_id = dim_date.date_id" }
  ]
};
