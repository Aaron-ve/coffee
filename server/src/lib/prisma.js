// Lazily creates the Prisma client on first use. This keeps the module importable
// before `prisma generate` has run (for example in unit tests), and gives one shared client.
let client = null;

async function load() {
  if (!client) {
    const { PrismaClient } = await import('@prisma/client');
    client = new PrismaClient();
  }
  return client;
}

// Tests inject an in-memory client through this hook. Production code never calls it.
export function __useClientForTests(fake) {
  client = fake;
}

// Usage: db.product.findMany({ ... }) — proxies to the real client on first call.
export const db = new Proxy(
  {},
  {
    get(_target, model) {
      return new Proxy(
        {},
        {
          get(_t, method) {
            return async (...args) => {
              const c = await load();
              return c[model][method](...args);
            };
          },
        },
      );
    },
  },
);
