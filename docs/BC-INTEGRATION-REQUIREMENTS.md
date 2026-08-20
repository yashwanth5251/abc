# Business Central Integration Requirements  
## Pallet Freight Estimator ↔ Microsoft Dynamics 365 Business Central

**Document owner:** Freight Estimator (React) team  
**Audience:** Business Central development / AL team  
**Purpose:** Define APIs and data contracts so BC can expose Item Card + Item Carton data for freight estimation  
**Date:** August 2026  

---

## 1. Summary

The Freight Estimator app needs to load product and packaging details from Business Central when a user enters an **Item No.** (example: `TM20ID`).

Today users enter carton data manually. After this integration:

1. User enters Item No. in the Freight Estimator  
2. App calls BC APIs  
3. BC returns item + carton packaging rows  
4. App auto-fills units/box, carton dimensions, and weight for LTL quoting  

BC team may either:

- Expose existing tables via **custom API pages**, or  
- Create a dedicated **Carton Details API** (preferred)

---

## 2. Consumer application (our tech stack)

| Layer | Technology |
|--------|------------|
| Frontend | React 18 + Vite + TypeScript |
| Routing | React Router |
| Backend API | Express (Node.js) |
| Validation | Zod |
| State | Zustand |
| Hosting | Vercel (frontend) + Express `/api` |
| Auth to BC | OAuth 2.0 client credentials via Azure AD (preferred) |

**Important:** All BC calls will be made **server-side** from Express. Browser will never hold BC credentials.

### Our environment needs from BC / Azure

| Config | Description |
|--------|-------------|
| Tenant ID | Azure AD tenant |
| Client ID / Secret | App registration for Freight Estimator |
| Environment | e.g. `Production` / `Sandbox` |
| Company ID / Name | BC company GUID or name |
| Base URL | BC API endpoint |

---

## 3. Source data in Business Central (confirmed UI path)

### 3.1 Item Card

**Path:** Item Card for the product  

Example item:

- **Item No.:** `TM20ID`  
- **Description:** Premium 20 oz TiTUS® Double Wall Stainless Steel Insulated Tumbler  
- **Product Size:** `6.6" H x 3.5" W`  
- Other useful fields: Vendor No., Category / Sub Category, Material, Shipping Agent Code  

### 3.2 Item Carton → Carton Details

**Path:** Item Card → ribbon **New** → **Item Carton** → **Carton Details**

Observed columns:

| BC column | Example | Required for Freight Estimator |
|-----------|---------|----------------------------------|
| Item No. | TM20ID | Yes |
| Carton Code | CARTON1, CARTON2, TM20ID_1 | Yes |
| Carton Quantity | 1.00 | Optional |
| Item Quantity | 12 / 24 / 48 | **Yes** (units per box) |
| Length (Inch) | 15 / 24 | **Yes** |
| Width (Inch) | 12 / 16 | **Yes** |
| Height (Inch) | 8 / 12 | **Yes** |
| Weight (Lbs) | 8 / 18 | **Yes** |
| Default on Web | Yes / No | **Yes** (choose default carton) |

Example rows for `TM20ID`:

| Carton Code | Item Qty | L × W × H (in) | Weight (lbs) | Default on Web |
|-------------|----------|----------------|--------------|----------------|
| CARTON1 | 12 | 15 × 12 × 8 | 8 | Yes |
| CARTON2 | 24 | 24 × 16 × 12 | 18 | No |

---

## 4. APIs requested from Business Central

Please expose read-only REST APIs (API v2.0 style or custom AL API pages).

### 4.1 Get Item by Item No.

**Purpose:** Load item header/description/product size.

```
GET /api/freightEstimator/v1.0/companies({companyId})/items('{itemNo}')
```

**Example:** `/items('TM20ID')`

**Required response fields:**

```json
{
  "itemNo": "TM20ID",
  "description": "Premium 20 oz TiTUS® Double Wall Stainless Steel Insulated Tumbler",
  "productSize": "6.6\" H x 3.5\" W",
  "itemCategory": "TITUS",
  "material": "18/8 Double Wall Food Grade F",
  "vendorNo": "XBRANDS",
  "blocked": false
}
```

### 4.2 Get Carton Details by Item No. (preferred dedicated API)

**Purpose:** Load all carton packaging options for an item.

```
GET /api/freightEstimator/v1.0/companies({companyId})/itemCartons?$filter=itemNo eq 'TM20ID'
```

or

```
GET /api/freightEstimator/v1.0/companies({companyId})/items('{itemNo}')/cartonDetails
```

**Required response fields (array):**

```json
{
  "value": [
    {
      "itemNo": "TM20ID",
      "cartonCode": "CARTON1",
      "cartonQuantity": 1,
      "itemQuantity": 12,
      "lengthInch": 15,
      "widthInch": 12,
      "heightInch": 8,
      "weightLbs": 8,
      "defaultOnWeb": true
    },
    {
      "itemNo": "TM20ID",
      "cartonCode": "CARTON2",
      "cartonQuantity": 1,
      "itemQuantity": 24,
      "lengthInch": 24,
      "widthInch": 16,
      "heightInch": 12,
      "weightLbs": 18,
      "defaultOnWeb": false
    }
  ]
}
```

### 4.3 Combined endpoint (optional but recommended)

One call that returns item + cartons together:

```
GET /api/freightEstimator/v1.0/companies({companyId})/itemPackaging('{itemNo}')
```

```json
{
  "item": { "...item fields..." },
  "cartons": [ { "...carton fields..." } ]
}
```

---

## 5. Field mapping (BC → Freight Estimator)

| BC source | Our form / estimate field |
|-----------|---------------------------|
| Item No. | SKU / lookup key |
| Description | Commodity / Description |
| Item Category / Sub Category | Category |
| Product Size | Product size (display / packing advisor) |
| Carton → Item Quantity | Units Per Box |
| Carton → Length (Inch) | Box Length (in) |
| Carton → Width (Inch) | Box Width (in) |
| Carton → Height (Inch) | Box Height (in) |
| Carton → Weight (Lbs) | Box Weight (lbs) |
| Carton → Default on Web = true | Auto-selected carton |

**Selection rule:**  
If multiple cartons exist, use the row where **Default on Web = Yes**.  
If none flagged, return all cartons and let the UI choose (prefer largest common pack or first row — BC should document which is intended default).

---

## 6. Functional requirements for BC team

1. **Publish API access** for Item + Item Carton (Carton Details).  
2. Prefer a **custom API page/table** for Carton Details if not on standard Item API.  
3. Support lookup by **Item No.** exactly as on Item Card (`TM20ID`).  
4. Return dimensions in **inches** and weight in **lbs** (as shown in UI).  
5. Include **Default on Web** so our app can pick the correct carton.  
6. Exclude or flag **Blocked** items (`blocked: true` → our app shows an error).  
7. Provide **sandbox** credentials first, then production.  
8. Document exact OData/API property names (JSON keys) in a sample response.  
9. Provide sample successful responses for `TM20ID` including both CARTON1 and CARTON2.  
10. Confirm pagination / `$filter` / `$select` support if using OData.

---

## 7. Non-functional requirements

| Requirement | Expectation |
|------------|-------------|
| Auth | OAuth 2.0 client credentials (Azure AD) |
| Protocol | HTTPS REST / OData |
| Latency | Prefer &lt; 2 seconds for item + cartons |
| Availability | Same as BC environment SLA |
| Rate limits | Document limits; we will cache briefly (5–15 min) |
| Errors | Standard HTTP codes + clear message body |

### Error examples we need

| Case | HTTP | Message idea |
|-------|-------|--------------|
| Item not found | 404 | Item TM20ID not found |
| Item blocked | 409 or 403 | Item is blocked |
| No carton rows | 200 with empty `cartons: []` | Allow UI to warn user |
| Unauthorized | 401 | Token invalid / missing permission |

---

## 8. Security / permissions

Grant the Freight Estimator app registration:

- Read access to **Items**  
- Read access to **Item Carton / Carton Details** table(s)  
- No write permission required for phase 1  

Please confirm table/API page names in AL (e.g. `Item Carton`, `Item Carton Line`).

---

## 9. Acceptance criteria (phase 1)

- [ ] Given Item No. `TM20ID`, API returns description and product size  
- [ ] Same call (or second call) returns carton rows with qty, L/W/H, weight  
- [ ] Default-on-web carton is identifiable  
- [ ] Freight Estimator can map response into Units/Box + Box dims + Weight  
- [ ] Works in BC **Sandbox** with Azure AD app credentials  
- [ ] Sample Postman/curl collection provided by BC team  

---

## 10. Out of scope (phase 1)

- Writing/updating Item or Carton data from Freight Estimator  
- Inventory quantities / availability  
- Pricing / sales orders  
- Vendor imprint colors (Item Imprint Vendor / Color)  
- Shipping Charge Setup  

Those can be later phases if needed.

---

## 11. Implementation ownership

| Team | Responsibility |
|------|----------------|
| **BC team** | Create/publish Item + Carton Details APIs; provide auth; sample payloads |
| **Freight Estimator team** | Express BC client, `/api/bc/...` routes, UI “Load from Business Central”, field mapping into estimator |

---

## 12. Suggested timeline checkpoints

1. BC confirms table names + whether custom API is needed  
2. BC delivers sandbox API + sample JSON for `TM20ID`  
3. Freight team builds client + UI load button  
4. Joint test: load TM20ID → carton auto-fill → quote calculates  
5. Production credentials + go-live  

---

## 13. Contact / handoff checklist for BC team

Please return:

1. API base URL + company id  
2. Azure AD app permission setup instructions  
3. Exact endpoint paths  
4. OpenAPI/Swagger or sample JSON for Item + Cartons  
5. Confirmation of dimension units (inches) and weight units (lbs)  
6. Name of AL objects created for Carton Details API  

---

## Appendix A — How our app will call BC (for context)

```text
User enters Item No. in React UI
        ↓
POST/GET Express: /api/bc/items/TM20ID
        ↓
Express gets Azure AD token
        ↓
BC: itemPackaging('TM20ID')  OR  items + itemCartons
        ↓
Map default carton → unitsPerBox, box L/W/H, boxWeight
        ↓
Existing freight estimate + live quote engine (unchanged)
```

## Appendix B — UI reference (from BC screens)

- Item Card shows Item No., Description, Product Size  
- Navigation: **New → Item Carton**  
- Carton Details grid columns: Item No., Carton Code, Carton Quantity, Item Quantity, Length, Width, Height, Weight, Default on Web  

---

**End of requirements document**
