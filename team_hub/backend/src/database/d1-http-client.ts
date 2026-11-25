/**
 * D1 HTTP Adapter — connects to Cloudflare D1 via REST API from Node.js.
 * Implements the D1Database interface expected by drizzle-orm/d1.
 */

export interface D1HttpConfig {
  accountId: string;
  apiToken: string;
  databaseId: string;
  baseUrl?: string;
}

interface D1HttpStatement {
  sql: string;
  params: (string | number | null)[];
}

function sanitizeParams(params: (string | number | null)[]): (string | number | null)[] {
  return params.map((p) => (p === null ? null : String(p)));
}

class D1HttpBoundStatement {
  constructor(
    private readonly client: D1HttpClient,
    private readonly sql: string,
    private readonly params: (string | number | null)[],
  ) {}

  bind(...params: (string | number | null)[]): D1HttpBoundStatement {
    return new D1HttpBoundStatement(this.client, this.sql, params);
  }

  async run(): Promise<{ results: unknown[]; success: boolean; meta: Record<string, unknown> }> {
    return this.client.execute(this.sql, this.params);
  }

  async all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean; meta: Record<string, unknown> }> {
    return this.client.execute(this.sql, this.params);
  }

  async get<T = Record<string, unknown>>(): Promise<{ results: T; success: boolean; meta: Record<string, unknown> }> {
    const result = await this.client.execute(this.sql, this.params);
    return { ...result, results: result.results[0] as T };
  }

  async values<T extends unknown[]>(): Promise<{ results: T[]; success: boolean; meta: Record<string, unknown> }> {
    return this.client.execute(this.sql, this.params);
  }

  async raw(): Promise<unknown[]> {
    const result = await this.client.execute(this.sql, this.params);
    return (result.results as Record<string, unknown>[]).map((row) => Object.values(row));
  }
}

class D1HttpPreparedStatement {
  constructor(
    private readonly client: D1HttpClient,
    private readonly sql: string,
  ) {}

  bind(...params: (string | number | null)[]): D1HttpBoundStatement {
    return new D1HttpBoundStatement(this.client, this.sql, params);
  }

  async run(...params: (string | number | null)[]): Promise<{ results: unknown[]; success: boolean; meta: Record<string, unknown> }> {
    return this.client.execute(this.sql, params);
  }

  async all<T = Record<string, unknown>>(...params: (string | number | null)[]): Promise<{ results: T[]; success: boolean; meta: Record<string, unknown> }> {
    return this.client.execute(this.sql, params);
  }

  async get<T = Record<string, unknown>>(...params: (string | number | null)[]): Promise<{ results: T; success: boolean; meta: Record<string, unknown> }> {
    const result = await this.client.execute(this.sql, params);
    return { ...result, results: result.results[0] as T };
  }

  async values<T extends unknown[]>(...params: (string | number | null)[]): Promise<{ results: T[]; success: boolean; meta: Record<string, unknown> }> {
    return this.client.execute(this.sql, params);
  }

  async raw(...params: (string | number | null)[]): Promise<unknown[]> {
    const result = await this.client.execute(this.sql, params);
    return (result.results as Record<string, unknown>[]).map((row) => Object.values(row));
  }
}

class D1HttpClient {
  private readonly baseUrl: string;

  constructor(private readonly config: D1HttpConfig) {
    this.baseUrl = config.baseUrl || 'https://api.cloudflare.com/client/v4';
  }

  private get queryUrl(): string {
    return `${this.baseUrl}/accounts/${this.config.accountId}/d1/database/${this.config.databaseId}/query`;
  }

  private get batchUrl(): string {
    return `${this.baseUrl}/accounts/${this.config.accountId}/d1/database/${this.config.databaseId}/batch`;
  }

  private headers(): Record<string, string> {
    return {
      'Authorization': `Bearer ${this.config.apiToken}`,
      'Content-Type': 'application/json',
    };
  }

  async execute(sql: string, params: (string | number | null)[] = []): Promise<{
    results: unknown[];
    success: boolean;
    meta: Record<string, unknown>;
  }> {
    const body = JSON.stringify({ sql, params: sanitizeParams(params) });
    const res = await fetch(this.queryUrl, {
      method: 'POST',
      headers: this.headers(),
      body,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`D1 HTTP error ${res.status}: ${text}`);
    }

    const json = await res.json() as { result: Array<{ results: unknown[]; success: boolean; meta: Record<string, unknown> }>; success: boolean; errors: Array<{ message: string }> };

    if (!json.success || json.errors?.length) {
      throw new Error(`D1 query failed: ${json.errors?.map((e) => e.message).join(', ') || 'unknown'}`);
    }

    const first = json.result?.[0];
    return {
      results: first?.results || [],
      success: first?.success ?? true,
      meta: first?.meta || {},
    };
  }

  async executeBatch(statements: D1HttpStatement[]): Promise<Array<{
    results: unknown[];
    success: boolean;
    meta: Record<string, unknown>;
  }>> {
    const body = JSON.stringify({
      batch: statements.map((s) => ({
        sql: s.sql,
        params: sanitizeParams(s.params),
      })),
    });

    const res = await fetch(this.batchUrl, {
      method: 'POST',
      headers: this.headers(),
      body,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`D1 batch error ${res.status}: ${text}`);
    }

    const json = await res.json() as { result: Array<{ results: unknown[]; success: boolean; meta: Record<string, unknown> }>; success: boolean; errors: Array<{ message: string }> };

    if (!json.success || json.errors?.length) {
      throw new Error(`D1 batch failed: ${json.errors?.map((e) => e.message).join(', ') || 'unknown'}`);
    }

    return json.result || [];
  }

  prepare(sql: string): D1HttpPreparedStatement {
    return new D1HttpPreparedStatement(this, sql);
  }

  async batch(statements: D1HttpBoundStatement[]): Promise<unknown[]> {
    const stmts: D1HttpStatement[] = statements.map((s) => ({
      sql: (s as any).sql,
      params: (s as any).params,
    }));
    const results = await this.executeBatch(stmts);
    return results.map((r) => ({ results: r.results }));
  }

  async exec(sql: string): Promise<{ results: unknown[]; success: boolean; meta: Record<string, unknown> }> {
    return this.execute(sql);
  }
}

/**
 * Creates a D1 HTTP client that implements the D1Database interface
 * compatible with drizzle-orm/d1.
 */
export function createD1HttpClient(config: D1HttpConfig): D1HttpClient {
  return new D1HttpClient(config);
}
