# JavaScript Style & Quality Guidance (Anti-AI-Slop Ruleset)

Senior developers can often spot AI-generated JavaScript within seconds. While AI code usually works on the happy path, it suffers from distinct patterns: excessive boilerplate, robotic commenting, over-engineered abstractions, and defensive paranoia. 

Use this guide—either as a personal checklist or directly inside your `.cursorrules` / AI system prompts—to ensure your JavaScript reads like it was written by a seasoned engineer.

---

## 1. Comments & Documentation

AI models are trained heavily on tutorials and documentation, leading them to narrate every single line of code.

* **Explain *Why*, Never *What*:** Do not write comments that translate syntax into English. Only add comments when business logic is non-obvious, a workaround is required, or a regex needs decoding.
* **Avoid Section Divider Banners:** Never use ASCII banners like `// ==================== HELPER FUNCTIONS ====================`. If a file needs visual dividers, it needs to be split into separate modules.
* **No JSDoc Bloat on Simple Functions:** Do not write 10-line JSDoc blocks for self-explanatory internal functions. Reserve JSDoc for public library APIs or complex data structures (or just use TypeScript).

```javascript
// ❌ AI Pattern (Narrating the obvious)
// Check if the user is active and has admin privileges
if (user.isActive && user.role === 'admin') {
  // Grant access to the dashboard
  grantAccess(user);
}

// ✅ Human Senior Pattern (Self-documenting code, comments only for edge cases)
if (user.isActive && user.role === 'admin') {
  // Legacy admins migrated from v1 still hold 'admin' role without active flags in staging
  grantAccess(user);
}
```

---

## 2. Control Flow & Guard Clauses

AI loves deeply nested `if/else` pyramids and redundant boolean returns.

* **Use Early Returns (Guard Clauses):** Flatten your functions by handling edge cases and invalid states at the very top.
* **Eliminate Redundant `else` After `return`:** If an `if` block returns, throws, or continues, do not wrap the rest of the function in an `else`.
* **Return Boolean Expressions Directly:** Never write `if (condition) { return true; } else { return false; }`.

```javascript
// ❌ AI Pattern (Nested & verbose)
function processOrder(order) {
  if (order) {
    if (order.items && order.items.length > 0) {
      if (order.isPaid) {
        return shipOrder(order);
      } else {
        throw new Error('Order is not paid');
      }
    } else {
      return false;
    }
  } else {
    return null;
  }
}

// ✅ Human Senior Pattern (Flat & direct)
function processOrder(order) {
  if (!order) return null;
  if (!order.items?.length) return false;
  if (!order.isPaid) throw new Error('Order is not paid');

  return shipOrder(order);
}
```

---

## 3. Error Handling & Defensive Paranoia

Studies on AI code quality consistently highlight "defensive bloat"—wrapping everything in `try/catch` blocks and checking for `null`/`undefined` at every single step, even when the data shape is guaranteed.

* **Don't Swallow Errors with Generic Logs:** Never write `catch (error) { console.error('An error occurred:', error); }` unless it is the absolute top-level boundary of your app. Either handle the error meaningfully, rethrow it with context, or let it bubble up.
* **Trust Your Data Boundaries:** Validate external inputs (API responses, user form data, `localStorage`) once at the entry point. Do not re-validate the same object across five internal helper functions.
* **Avoid Redundant Fallbacks:** Avoid chaining unnecessary fallbacks like `const items = (data && data.items && Array.isArray(data.items)) ? data.items : [];` when modern JS (`const items = data?.items ?? [];`) suffices.

---

## 4. Naming Conventions

AI defaults to generic, textbook variable names that lack domain context.

* **Ban Generic Placeholders:** Avoid `data`, `result`, `response`, `item`, `temp`, `obj`, `val`, or `handleData` unless the function is genuinely polymorphic (like a generic utility). Use domain-specific names (`invoices`, `authPayload`, `activeUsers`).
* **Avoid Over-Verbosity:** Don't name variables `filteredActiveUserListArray`. Use `activeUsers`. The type and context already tell the reader it's a list.
* **Consistent Function Verbs:** Stick to a predictable vocabulary across your codebase: `fetch*` for network requests, `get*` for synchronous lookups, `parse*` for transformations, `is*`/`has*`/`can*` for booleans.

---

## 5. Modern Idiomatic JavaScript

AI often mixes ES5/ES6 styles or writes verbose loops instead of leveraging built-in language features cleanly.

* **Prefer Declarative Array Methods (Without Over-Chaining):** Use `.map()`, `.filter()`, and `.some()` for clean transformations. However, if you are chaining 4+ methods together or using a complex `.reduce()` to build an object, a standard `for...of` loop is much easier to read and debug.
* **Use `Object.groupBy`, `Set`, and `Map`:** Instead of writing manual frequency counters or deduplication loops with `.indexOf()`, use `new Set(array)` or `Map`.
* **Destructure Intentionally:** Destructure function parameters and object properties to make dependencies obvious, rather than repeating `config.api.endpoint`, `config.api.timeout`, `config.api.retries`.

```javascript
// ❌ AI Pattern (Verbose reduction & manual checks)
const getUniqueCategories = (products) => {
  const categories = [];
  if (products && Array.isArray(products)) {
    products.forEach((item) => {
      if (item && item.category && !categories.includes(item.category)) {
        categories.push(item.category);
      }
    });
  }
  return categories;
};

// ✅ Human Senior Pattern (Concise & idiomatic)
const getUniqueCategories = (products = []) => [
  ...new Set(products.map((p) => p.category).filter(Boolean)),
];
```

---

## 6. Architecture & Abstraction Discipline

* **Avoid Premature Abstractions:** AI loves creating `BaseManager`, `AbstractFactory`, or `DataProcessor` classes for a simple 40-line script. Prefer plain functions and modules until state management genuinely requires a class or closure.
* **Kill Dead Code & Placeholders:** AI frequently leaves behind unused parameters, `// TODO: Implement actual logic here`, or half-baked mock data mixed with real logic. Every line in a commit must serve a concrete purpose.
* **Keep Dependencies Lean:** Do not import heavy third-party libraries (like `lodash` or `moment`) for tasks native JavaScript handles natively (`structuredClone`, `Intl.DateTimeFormat`, `Object.groupBy`).

---

## 7. Quick Pre-Commit Checklist

Before finalizing any JavaScript file, scan for these telltale AI signatures:

1. Are there comments explaining *what* basic syntax does? *(Delete them)*
2. Are there empty or generic `try/catch` blocks that just `console.log`? *(Fix or remove)*
3. Are variables named `data`, `result`, `temp`, or `item`? *(Rename to domain nouns)*
4. Are there deeply nested `if/else` blocks? *(Flatten with guard clauses)*
5. Is there a class where three pure functions would be simpler? *(Refactor to functions)*