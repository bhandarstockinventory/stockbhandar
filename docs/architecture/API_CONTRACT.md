# Retail OS V2 API Contract Specification

This specification defines the HTTP REST routing conventions, request-response structures, standard status codes, and validation error layouts for the Retail OS V2 Fastify backend.

---

## 1. Global REST Routing Conventions
* **Base URL**: `/api/v2`
* **Headers Required**:
  - `Authorization: Bearer <JWT_TOKEN>` (Authenticates the user and encapsulates the tenant scope).
  - `X-Tenant-ID: <UUID>` (Verified against the token payload).
  - `Content-Type: application/json`

---

## 2. HTTP Status Code Mappings
* **`200 OK`**: Successful query retrieval or command execution.
* **`201 Created`**: Entity successfully provisioned.
* **`400 Bad Request`**: Request payload failed Zod schema validation.
* **`401 Unauthorized`**: JWT token missing, expired, or invalid.
* **`403 Forbidden`**: User has valid authentication but lacks the required role permission, or the tenant lacks subscription entitlements for the requested module.
* **`404 Not Found`**: Target aggregate ID does not exist.
* **`422 Unprocessable Entity`**: Request payload passed schema validation but failed domain business rules (e.g., credit limit exceeded).
* **`500 Internal Server Error`**: Unexpected database or server crash.

---

## 3. Command Execution Routing
All write mutations are routed through a POST endpoint matching their aggregate context:
* **Endpoint format**: `POST /api/v2/:context/commands`
* **Request Payload**:
  ```json
  {
    "commandType": "CompleteSaleCommand",
    "payload": {
      "saleId": "c001c234-a1a1-4234-bbbb-000000000001",
      "terminalId": "t001t234-a1a1-4234-bbbb-000000000001",
      "userId": "u001u234-a1a1-4234-bbbb-000000000001",
      "items": [
        {
          "productId": "p001p234-a1a1-4234-bbbb-000000000001",
          "quantity": 2,
          "unitPrice": 50.00
        }
      ],
      "payments": [
        {
          "id": "pay01c23-a1a1-4234-bbbb-000000000001",
          "method": "CASH",
          "amount": 100.00,
          "timestamp": 1783935600000
        }
      ]
    }
  }
  ```
* **Response Payload (Success - 200 OK)**:
  ```json
  {
    "status": "success",
    "commandId": "job01c23-a1a1-4234-bbbb-000000000001",
    "timestamp": 1783935600100
  }
  ```

---

## 4. Query Execution Routing
Queries use GET endpoints targeting specific read-model projections.

* **List & Search Endpoint format**: `GET /api/v2/:context/queries/:queryName`
* **Example query**: `/api/v2/catalog/queries/SearchProducts?query=milk&limit=10&offset=0`
* **Response Payload (Success - 200 OK)**:
  ```json
  {
    "data": [
      {
        "id": "p001p234-a1a1-4234-bbbb-000000000001",
        "name": "Amul Milk 1L",
        "sku": "AMUL-MILK-1L",
        "retailPrice": 80.00,
        "taxRatePercent": 5.00,
        "stockLevel": 45.0000
      }
    ],
    "pagination": {
      "limit": 10,
      "offset": 0,
      "total": 1
    }
  }
  ```

---

## 5. Standard Error Layouts

### A. Zod Schema Validation Failure (400 Bad Request)
Returned when a payload fails boundary verification:
```json
{
  "error": "ValidationError",
  "message": "Invalid request fields",
  "details": [
    {
      "path": "payload.sku",
      "code": "too_short",
      "message": "SKU must contain at least 3 characters"
    }
  ]
}
```

### B. Domain Invariant Violation (422 Unprocessable Entity)
Returned when aggregate validation fails:
```json
{
  "error": "DomainException",
  "message": "Cannot complete sale: Not fully paid.",
  "code": "INSUFFICIENT_PAYMENT"
}
```
