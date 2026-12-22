const test = require("node:test");
const assert = require("node:assert/strict");
const authorizeRole = require("../middleware/authorizeRole");

const createResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test("allows a user whose verified role is authorized", () => {
  const response = createResponse();
  let nextCalled = false;

  authorizeRole("provider")(
    { user: { role: "provider" } },
    response,
    () => {
      nextCalled = true;
    }
  );

  assert.equal(nextCalled, true);
  assert.equal(response.statusCode, 200);
});

test("denies a customer access to provider-only resources", () => {
  const response = createResponse();
  let nextCalled = false;

  authorizeRole("provider")(
    { user: { role: "customer" } },
    response,
    () => {
      nextCalled = true;
    }
  );

  assert.equal(nextCalled, false);
  assert.equal(response.statusCode, 403);
  assert.equal(response.body.success, false);
});

test("denies requests without authenticated role data", () => {
  const response = createResponse();

  authorizeRole("customer")({}, response, () => {
    assert.fail("next should not be called");
  });

  assert.equal(response.statusCode, 403);
});
