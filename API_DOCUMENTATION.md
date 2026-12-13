
# FloodGuard NG API Documentation

## 1. Introduction

FloodGuard NG is a location-based flood risk monitoring application for Nigeria. Its backend API provides endpoints for:

- User registration and authentication.
- Location search and geocoding.
- Weather information and flood risk assessment.
- Community flood report submission and retrieval.
- Flood report moderation by administrators.
- Saving locations for monitoring.
- Evaluating watched locations and generating in-app notification records.

This document describes the API endpoints currently implemented in the backend.

## 2. Base URLs

### Production

```text
https://floodguard-ng-1.onrender.com
```

### Local development

```text
http://localhost:5000
```

The application uses port `5000` locally unless another port is configured through the `PORT` environment variable.

All API requests should use the appropriate base URL followed by the endpoint path.

For example:

```text
https://floodguard-ng-1.onrender.com/api/health
```

## 3. General Request Information

### Content type

For requests containing JSON data, include:

```http
Content-Type: application/json
```

### Authentication

Some endpoints require authentication using a JSON Web Token (JWT).

After a successful login, the API returns a token. Include this token in the `Authorization` header when accessing protected endpoints.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Do not include the word `Bearer` inside the token itself. It is part of the header format.

### Response format

The API returns JSON responses.

Successful responses generally contain the requested resource or data. Failed requests return an HTTP error status and a JSON object containing an `error` message.

---

# 4. API Endpoints Overview

The following endpoints are currently implemented:

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/health` | Public | Check API availability |
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Authenticate a user |
| GET | `/api/locations/search` | Public | Search for Nigerian locations |
| GET | `/api/locations/risk` | Public | Retrieve weather and flood risk information |
| POST | `/api/reports` | Required | Submit a flood report |
| GET | `/api/reports` | Public | Retrieve flood reports |
| PATCH | `/api/reports/:id/moderate` | Admin | Moderate a flood report |
| POST | `/api/watched` | Required | Add a watched location |
| GET | `/api/watched` | Required | Retrieve the user's watched locations |
| POST | `/api/watched/evaluate` | Required | Evaluate watched locations and generate alerts |

**Authentication levels:**

- **Public:** No token is required.
- **Required:** A valid JWT is required.
- **Admin:** A valid JWT belonging to an administrator is required.

---

# 5. Health Check

## GET `/api/health`

Checks whether the Express API is responding.

### Authentication

Not required.

### Example request

```http
GET /api/health
```

### Successful response

Status: `200 OK`

```json
{
  "ok": true
}
```

**Important:** This endpoint confirms that the API server is responding. It does not verify database connectivity or the availability of external weather services.

---

# 6. Authentication Endpoints

## 6.1 Register a User

### POST `/api/auth/register`

Creates a new user account.

### Authentication

Not required.

### Request body

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Request fields

| Field | Type | Required | Description |
|---|---|---|---|
| name | String | Yes | User's full name |
| email | String | Yes | User's email address |
| password | String | Yes | Password with at least 6 characters |

### Successful response

Status: `201 Created`

```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "resident"
  }
}
```

New accounts receive the default role `resident`.

### Possible errors

| Status | Response | Description |
|---|---|---|
| 400 | `{"error":"Name, email, and 6+ char password required"}` | Required fields are missing or password is too short |
| 409 | `{"error":"Email already registered"}` | Email address already exists |
| 500 | `{"error":"Registration failed"}` | Server error during registration |

---

## 6.2 Login

### POST `/api/auth/login`

Authenticates an existing user and returns a JWT.

### Authentication

Not required.

### Request body

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Request fields

| Field | Type | Required | Description |
|---|---|---|---|
| email | String | Yes | Registered email address |
| password | String | Yes | Account password |

### Successful response

Status: `200 OK`

```json
{
  "token": "YOUR_JWT_TOKEN",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "resident"
  }
}
```

The token expires after **7 days**.

### Possible errors

| Status | Response | Description |
|---|---|---|
| 400 | `{"error":"Email and password are required"}` | Missing email or password |
| 401 | `{"error":"Invalid credentials"}` | Incorrect email or password |
| 500 | `{"error":"Authentication configuration error"}` | JWT secret is not configured |
| 500 | `{"error":"Login failed"}` | Server error during login |

### Frontend integration

After a successful login:

1. Receive the `token` from the response.
2. Store it using the frontend application's chosen secure token-management approach.
3. Include it in the Authorization header when calling protected endpoints.
4. Use the returned `user` object to display the authenticated user's information.

Example:

```javascript
const response = await fetch(
  `${API_BASE_URL}/api/auth/login`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email: "john@example.com",
      password: "password123"
    })
  }
);

const data = await response.json();

if (response.ok) {
  const token = data.token;
  const user = data.user;

  console.log("Logged in:", user);
}
```

---

# 7. Location Endpoints

## 7.1 Search Locations

### GET `/api/locations/search`

Searches for locations in Nigeria using external geocoding services.

The endpoint uses Open-Meteo Geocoding first and falls back to OpenStreetMap Nominatim when Open-Meteo returns no results.

### Authentication

Not required.

### Query parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| q | String | Yes | Location name to search for; minimum 2 characters |

### Example request

```http
GET /api/locations/search?q=Ikeja
```

### Successful response

Status: `200 OK`

```json
{
  "query": "Ikeja",
  "results": [
    {
      "name": "Ikeja",
      "city": "Ikeja",
      "state": "Lagos",
      "latitude": 6.6018,
      "longitude": 3.3515
    }
  ]
}
```

The coordinates and location values above are illustrative. Actual results depend on the geocoding service.

### Response fields

| Field | Type | Description |
|---|---|---|
| query | String | Search term supplied by the frontend |
| results | Array | Matching locations |
| name | String | Location name |
| city | String | City or administrative area |
| state | String | State or administrative area |
| latitude | Number | Location latitude |
| longitude | Number | Location longitude |

The service requests up to five results.

### Possible errors

| Status | Response | Description |
|---|---|---|
| 400 | `{"error":"Query \"q\" must be at least 2 chars"}` | Search term is missing or too short |
| 502 | `{"error":"Location search failed"}` | Geocoding service request failed |

### Frontend integration

The frontend should:

1. Allow the user to enter a location.
2. Send the location name as the `q` query parameter.
3. Display the returned results.
4. Allow the user to select a result.
5. Retain the selected location's latitude and longitude for the flood risk request.

Example:

```javascript
const response = await fetch(
  `${API_BASE_URL}/api/locations/search?q=Ikeja`
);

const data = await response.json();

if (response.ok) {
  console.log(data.results);
}
```

---

## 7.2 Get Location Flood Risk

### GET `/api/locations/risk`

Retrieves weather information and calculates the flood risk for a selected location.

The calculation combines current weather conditions, forecast rainfall and recent community flood reports.

### Authentication

Not required.

### Query parameters

The endpoint supports two ways of identifying a location.

**Option A: Search by location name**

| Parameter | Type | Required |
|---|---|---|
| q | String | Yes, when coordinates are not supplied |

Example:

```http
GET /api/locations/risk?q=Ikeja
```

When coordinates are not supplied, the API geocodes the location name and uses the first matching result.

**Option B: Search by coordinates**

| Parameter | Type | Required |
|---|---|---|
| lat | Number | Yes |
| lon | Number | Yes |
| q | String | No |

Example:

```http
GET /api/locations/risk?lat=6.6018&lon=3.3515&q=Ikeja
```

When coordinates are supplied, the API uses them directly. The optional `q` value is used as the displayed area name.

If coordinates are supplied without `q`, the area name defaults to `Selected Area`.

### Successful response

Status: `200 OK`

```json
{
  "areaName": "Ikeja",
  "latitude": 6.6018,
  "longitude": 3.3515,
  "weather": {
    "currentRainMm": 2.5,
    "temperatureC": 29.2,
    "total6hMm": 12.5,
    "peak6hMm": 4.5,
    "hourly": [
      0.5,
      1.0,
      2.5,
      4.5,
      2.0,
      2.0
    ]
  },
  "risk": {
    "riskLevel": "Medium",
    "score": 30
  },
  "recentReports": []
}
```

All values in this example are illustrative. Actual weather, risk scores and reports depend on the selected location and current data.

### Response fields

**Location information**

| Field | Type | Description |
|---|---|---|
| areaName | String | Name of the selected location |
| latitude | Number | Selected location latitude |
| longitude | Number | Selected location longitude |

**Weather information**

| Field | Type | Description |
|---|---|---|
| currentRainMm | Number | Current precipitation in millimetres |
| temperatureC | Number | Current temperature in degrees Celsius |
| total6hMm | Number | Total precipitation from the returned hourly forecast values |
| peak6hMm | Number | Highest hourly precipitation value in the returned forecast |
| hourly | Array | Hourly precipitation values |

**Risk information**

| Field | Type | Description |
|---|---|---|
| riskLevel | String | Calculated risk category: Low, Medium or High |
| score | Number | Calculated risk score |

**Recent reports**

`recentReports` is an array containing the matching flood report records. It is not simply a count.

The API considers reports that:

- Were submitted within the previous 24 hours.
- Have a status of `pending` or `verified`.
- Have latitude and longitude within 0.1 degrees above or below the selected coordinates.

### Flood risk calculation

The current implementation uses the following scoring rules.

**Current rainfall contribution**

| Condition | Points |
|---|---:|
| Current rainfall is at least 3 mm | 25 |
| Current rainfall is at least 10 mm | 45 |
| Below 3 mm | 0 |

The 10 mm condition takes precedence over the 3 mm condition.

**Forecast rainfall contribution**

| Condition | Points |
|---|---:|
| Peak hourly rainfall is at least 5 mm | 20 |
| Peak hourly rainfall is at least 15 mm | 35 |
| Below 5 mm | 0 |

The 15 mm condition takes precedence over the 5 mm condition.

**Community report contribution**

The API adds:

- 20 points for each recent High-severity report.
- 10 points for each recent report, regardless of severity.
- A maximum contribution of 40 points from community reports.

**Final risk classification**

| Score | Risk level |
|---|---|
| 0–29 | Low |
| 30–59 | Medium |
| 60–100 | High |

The score is capped at 100 for High risk.

### Possible errors

| Status | Response | Description |
|---|---|---|
| 400 | `{"error":"Provide ?q=Area or ?lat=...&lon=..."}` | Valid location information was not supplied |
| 404 | `{"error":"Location not found"}` | Location search returned no result |
| 502 | `{"error":"Unable to calculate flood risk"}` | Weather, database or risk calculation operation failed |

### Frontend integration

For a selected search result, pass its coordinates to the risk endpoint.

Example:

```javascript
const latitude = 6.6018;
const longitude = 3.3515;
const locationName = "Ikeja";

const response = await fetch(
  `${API_BASE_URL}/api/locations/risk?lat=${latitude}&lon=${longitude}&q=${encodeURIComponent(locationName)}`
);

const data = await response.json();

if (response.ok) {
  console.log("Weather:", data.weather);
  console.log("Flood risk:", data.risk);
  console.log("Recent reports:", data.recentReports);
}
```

The frontend can use the returned information to display:

- Current weather conditions.
- Rainfall forecast.
- Flood risk level.
- Flood risk score.
- Recent community reports.

**Note:** Weather forecast results are cached in memory for five minutes for coordinates rounded to three decimal places.

---

# 8. Flood Report Endpoints

## 8.1 Submit a Flood Report

### POST `/api/reports`

Allows an authenticated user to submit a community flood report.

### Authentication

Required.

### Request headers

```http
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

### Request body

```json
{
  "locationName": "Ikeja",
  "city": "Lagos",
  "latitude": 6.6018,
  "longitude": 3.3515,
  "reportType": "flooding",
  "severity": "High",
  "waterDepthCm": 35,
  "description": "Heavy flooding reported around the main road."
}
```

### Request fields

| Field | Type | Required | Description |
|---|---|---|---|
| locationName | String | Yes | Name of the affected location |
| city | String | No | City; defaults to Lagos |
| latitude | Number | Expected | Location latitude |
| longitude | Number | Expected | Location longitude |
| reportType | String | No | Type of incident; defaults to `flooding` |
| severity | String | Yes | `Low`, `Medium` or `High` |
| waterDepthCm | Number | No | Estimated water depth in centimetres |
| description | String | Yes | Description of the incident |

The frontend should always send valid numeric latitude and longitude values. The current controller converts these fields to numbers but does not explicitly validate their presence or numeric validity.

The controller does not enforce a fixed list of report types. The suggested report types in the database schema are:

- `flooding`
- `blocked_road`
- `drain_overflow`

### Successful response

Status: `201 Created`

```json
{
  "report": {
    "id": 1,
    "userId": 1,
    "locationId": null,
    "locationName": "Ikeja",
    "city": "Lagos",
    "latitude": 6.6018,
    "longitude": 3.3515,
    "reportType": "flooding",
    "severity": "High",
    "waterDepthCm": 35,
    "description": "Heavy flooding reported around the main road.",
    "status": "pending",
    "moderatorNote": null,
    "createdAt": "2026-12-13T10:00:00.000Z"
  }
}
```

The example record is illustrative.

A newly submitted report receives the status `pending` by default.

### Possible errors

| Status | Response | Description |
|---|---|---|
| 400 | `{"error":"Invalid report payload"}` | Required location name or description is missing, or severity is invalid |
| 401 | `{"error":"Missing Bearer token"}` | Authentication token is missing |
| 401 | `{"error":"Invalid or expired token"}` | Token is invalid or expired |
| 500 | `{"error":"Failed to submit report"}` | Server or database error |

### Frontend integration

The frontend should:

1. Collect the incident details.
2. Obtain the selected location's coordinates.
3. Validate the required fields.
4. Send the report with the user's JWT.
5. Display a success message when the API returns `201 Created`.
6. Inform the user that the report is pending moderation.

Example:

```javascript
const response = await fetch(
  `${API_BASE_URL}/api/reports`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({
      locationName: "Ikeja",
      city: "Lagos",
      latitude: 6.6018,
      longitude: 3.3515,
      reportType: "flooding",
      severity: "High",
      waterDepthCm: 35,
      description: "Heavy flooding reported around the main road."
    })
  }
);

const data = await response.json();

if (response.ok) {
  console.log("Report submitted:", data.report);
}
```

---

## 8.2 Retrieve Flood Reports

### GET `/api/reports`

Retrieves community flood reports.

### Authentication

Not required.

### Query parameters

All query parameters are optional.

| Parameter | Type | Description |
|---|---|---|
| city | String | Filter reports by city |
| severity | String | Filter by severity |
| status | String | Filter by report status |

### Example requests

Retrieve all reports:

```http
GET /api/reports
```

Retrieve reports in Lagos:

```http
GET /api/reports?city=Lagos
```

Retrieve High-severity reports:

```http
GET /api/reports?severity=High
```

Retrieve pending reports:

```http
GET /api/reports?status=pending
```

Combine filters:

```http
GET /api/reports?city=Lagos&severity=High&status=pending
```

### Successful response

Status: `200 OK`

```json
{
  "reports": [
    {
      "id": 1,
      "userId": 1,
      "locationId": null,
      "locationName": "Ikeja",
      "city": "Lagos",
      "latitude": 6.6018,
      "longitude": 3.3515,
      "reportType": "flooding",
      "severity": "High",
      "waterDepthCm": 35,
      "description": "Heavy flooding reported around the main road.",
      "status": "pending",
      "moderatorNote": null,
      "createdAt": "2026-12-13T10:00:00.000Z"
    }
  ]
}
```

### Important behaviour

- Reports are returned in descending order of creation date, with the newest first.
- The endpoint returns a maximum of 50 reports.
- Pagination is not currently implemented.
- The endpoint is publicly accessible.

### Possible errors

| Status | Response | Description |
|---|---|---|
| 500 | `{"error":"Failed to retrieve reports"}` | Server or database error |

---

## 8.3 Moderate a Flood Report

### PATCH `/api/reports/:id/moderate`

Allows an administrator to update the status of a submitted flood report and optionally add a moderation note.

### Authentication

Admin only.

### URL parameter

| Parameter | Type | Description |
|---|---|---|
| id | Integer | ID of the flood report |

### Request headers

```http
Authorization: Bearer ADMIN_JWT_TOKEN
Content-Type: application/json
```

### Request body

```json
{
  "status": "verified",
  "moderatorNote": "Report reviewed and confirmed."
}
```

### Accepted status values

- `verified`
- `resolved`
- `dismissed`

### Successful response

Status: `200 OK`

```json
{
  "report": {
    "id": 1,
    "userId": 1,
    "locationName": "Ikeja",
    "city": "Lagos",
    "latitude": 6.6018,
    "longitude": 3.3515,
    "reportType": "flooding",
    "severity": "High",
    "waterDepthCm": 35,
    "description": "Heavy flooding reported around the main road.",
    "status": "verified",
    "moderatorNote": "Report reviewed and confirmed.",
    "createdAt": "2026-12-13T10:00:00.000Z"
  }
}
```

The example is illustrative.

### Possible errors

| Status | Response | Description |
|---|---|---|
| 400 | `{"error":"Invalid report ID"}` | Report ID is not a positive integer |
| 400 | `{"error":"Invalid status"}` | Status is not accepted |
| 401 | `{"error":"Missing Bearer token"}` | Token is missing |
| 401 | `{"error":"Invalid or expired token"}` | Token is invalid or expired |
| 403 | `{"error":"Admin privileges required"}` | User is not an administrator |
| 404 | `{"error":"Report not found"}` | Report does not exist |
| 500 | `{"error":"Failed to moderate report"}` | Server or database error |

**Note:** The moderation controller accepts `dismissed` as a status, although the status comment in the Prisma schema does not list it. The implemented controller behaviour is documented here.

---

# 9. Watched Location Endpoints

Watched locations allow authenticated users to save locations they want the application to monitor.

## 9.1 Add a Watched Location

### POST `/api/watched`

Adds a location to the authenticated user's watched locations.

### Authentication

Required.

### Request headers

```http
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

### Request body

```json
{
  "name": "Ikeja",
  "city": "Lagos",
  "state": "Lagos",
  "latitude": 6.6018,
  "longitude": 3.3515,
  "nickname": "My Home",
  "alertThreshold": "Medium"
}
```

### Request fields

| Field | Type | Required by controller | Description |
|---|---|---|---|
| name | String | Not explicitly validated | Location name |
| city | String | No | City; defaults to Lagos |
| state | String | No | State; defaults to Lagos |
| latitude | Number | Not explicitly validated | Location latitude |
| longitude | Number | Not explicitly validated | Location longitude |
| nickname | String | No | User-defined name for the location |
| alertThreshold | String | No | Stored alert threshold; defaults to Medium |

The frontend should provide a valid location name and numeric coordinates.

The currently suggested threshold values in the schema are `Medium` and `High`. However, the current alert evaluation logic does not use this threshold when deciding whether to create an alert.

### Successful response

Status: `201 Created`

```json
{
  "watched": {
    "id": 1,
    "userId": 1,
    "locationId": 1,
    "nickname": "My Home",
    "alertThreshold": "Medium",
    "lastNotifiedRisk": null,
    "createdAt": "2026-12-13T10:00:00.000Z",
    "location": {
      "id": 1,
      "name": "Ikeja",
      "city": "Lagos",
      "state": "Lagos",
      "latitude": 6.6018,
      "longitude": 3.3515,
      "lastRiskLevel": "Low",
      "lastCheckedAt": null
    }
  }
}
```

The example is illustrative.

### Possible errors

| Status | Response | Description |
|---|---|---|
| 401 | `{"error":"Missing Bearer token"}` | Token is missing |
| 401 | `{"error":"Invalid or expired token"}` | Token is invalid or expired |
| 500 | `{"error":"Failed to add watched location"}` | Server or database error |

### Frontend integration

```javascript
const response = await fetch(
  `${API_BASE_URL}/api/watched`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({
      name: "Ikeja",
      city: "Lagos",
      state: "Lagos",
      latitude: 6.6018,
      longitude: 3.3515,
      nickname: "My Home",
      alertThreshold: "Medium"
    })
  }
);

const data = await response.json();

if (response.ok) {
  console.log("Watched location added:", data.watched);
}
```

---

## 9.2 Retrieve Watched Locations

### GET `/api/watched`

Retrieves the watched locations belonging to the currently authenticated user.

### Authentication

Required.

### Request headers

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Example request

```http
GET /api/watched
```

### Successful response

Status: `200 OK`

```json
{
  "watched": [
    {
      "id": 1,
      "userId": 1,
      "locationId": 1,
      "nickname": "My Home",
      "alertThreshold": "Medium",
      "lastNotifiedRisk": null,
      "createdAt": "2026-12-13T10:00:00.000Z",
      "location": {
        "id": 1,
        "name": "Ikeja",
        "city": "Lagos",
        "state": "Lagos",
        "latitude": 6.6018,
        "longitude": 3.3515,
        "lastRiskLevel": "Low",
        "lastCheckedAt": null
      }
    }
  ]
}
```

### Important behaviour

- The endpoint returns only locations belonging to the authenticated user.
- Each watched record includes its related location information.
- The endpoint does not return watched locations belonging to other users.

### Possible errors

| Status | Response | Description |
|---|---|---|
| 401 | `{"error":"Missing Bearer token"}` | Token is missing |
| 401 | `{"error":"Invalid or expired token"}` | Token is invalid or expired |
| 500 | `{"error":"Failed to retrieve watched locations"}` | Server or database error |

---

## 9.3 Evaluate Watched Locations

### POST `/api/watched/evaluate`

Checks the weather conditions for all watched locations belonging to the authenticated user and creates notification records when qualifying risk changes are detected.

### Authentication

Required.

### Request headers

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Request body

No request body is required.

### Example request

```http
POST /api/watched/evaluate
```

### Successful response

Status: `200 OK`

```json
{
  "checked": 2,
  "alerts": [
    {
      "id": 1,
      "userId": 1,
      "locationName": "My Home",
      "newRisk": "Medium",
      "message": "Flood risk is now Medium in Ikeja (5 mm/h rain).",
      "isRead": false,
      "createdAt": "2026-12-13T10:00:00.000Z"
    }
  ]
}
```

The values are illustrative.

### Response fields

| Field | Type | Description |
|---|---|---|
| checked | Number | Number of watched locations evaluated |
| alerts | Array | Notification records created during the evaluation |

### How the evaluation works

For each watched location, the API:

1. Retrieves the weather forecast using its stored coordinates.
2. Calculates the flood risk using weather information.
3. Checks whether the calculated risk is above Low.
4. Compares the new risk with the location's `lastNotifiedRisk`.
5. Creates a notification record if the risk is not Low and differs from the previous notified risk.
6. Updates the watched location's `lastNotifiedRisk`.

### Important implementation details

- The evaluation currently uses weather data only. It does not include community flood reports in this particular calculation.
- The stored `alertThreshold` is not currently applied by the evaluation logic.
- A notification is created in the database; this endpoint does not send an email, SMS or push notification.
- Evaluation is triggered by calling this endpoint. The current backend does not implement an automatic scheduled evaluation.
- If no qualifying risk change is detected, the `alerts` array will be empty.

### Possible errors

| Status | Response | Description |
|---|---|---|
| 401 | `{"error":"Missing Bearer token"}` | Token is missing |
| 401 | `{"error":"Invalid or expired token"}` | Token is invalid or expired |
| 500 | `{"error":"Failed to evaluate watched locations"}` | Server, database or weather service error |

### Frontend integration

```javascript
const response = await fetch(
  `${API_BASE_URL}/api/watched/evaluate`,
  {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`
    }
  }
);

const data = await response.json();

if (response.ok) {
  console.log("Locations checked:", data.checked);
  console.log("New alerts:", data.alerts);
}
```

The frontend can display the returned alerts to the authenticated user.

---

# 10. Authentication and Authorization Summary

The backend uses JWT-based authentication.

### How protected endpoints work

1. The user registers or logs in.
2. The API returns a JWT after successful login.
3. The frontend includes the token in the Authorization header.
4. The backend verifies the token before allowing access to protected endpoints.
5. For administrator-only operations, the backend also checks that the authenticated user's role is `admin`.

### User roles

The database currently defines these roles:

| Role | Description |
|---|---|
| resident | Default role assigned to newly registered users |
| admin | Administrator role |

A normal resident cannot moderate flood reports.

### Authentication error responses

| Status | Error | Meaning |
|---|---|---|
| 401 | Missing Bearer token | No valid Bearer header was supplied |
| 401 | Invalid or expired token | Token verification failed |
| 403 | Admin privileges required | Authenticated user does not have the admin role |

---

# 11. Frontend Integration Guide

## Recommended API base URL configuration

The frontend should use one configurable API base URL instead of hardcoding the production or local address in every request.

For example:

```javascript
const API_BASE_URL = "https://floodguard-ng-1.onrender.com";
```

For local development:

```javascript
const API_BASE_URL = "http://localhost:5000";
```

If the frontend is served by the same Express application, relative paths such as `/api/locations/search` can also be used.

## Suggested frontend workflow

### A. User registration and login

1. Register using `/api/auth/register`.
2. Log in using `/api/auth/login`.
3. Receive and retain the JWT.
4. Use the JWT for protected operations.

### B. Location search and flood risk

1. Allow the user to enter a location.
2. Call `/api/locations/search`.
3. Display the returned locations.
4. Let the user select a location.
5. Pass the selected coordinates to `/api/locations/risk`.
6. Display the returned weather and risk information.

### C. Community flood reporting

1. Require the user to log in.
2. Collect the flood report information.
3. Include the selected location's coordinates.
4. Submit the report through `/api/reports`.
5. Display the submission result and pending status.

### D. Viewing community reports

1. Call `/api/reports`.
2. Apply optional city, severity or status filters.
3. Display the returned reports.

### E. Watched locations

1. Require the user to log in.
2. Allow the user to select a location.
3. Save it through `/api/watched`.
4. Retrieve saved locations through `GET /api/watched`.
5. Trigger an evaluation through `POST /api/watched/evaluate`.
6. Display any notification records returned by the evaluation.

---

# 12. Common HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request completed successfully |
| 201 | Resource created successfully |
| 400 | Invalid request or missing required information |
| 401 | Authentication required or token invalid |
| 403 | Authenticated user does not have permission |
| 404 | Requested resource or location not found |
| 409 | Conflict, such as an already registered email |
| 500 | Internal server or database error |
| 502 | External service or flood risk calculation failure |

---

# 13. Important Notes and Current API Limitations

The following points describe the current backend implementation and should be considered during frontend integration.

1. **No notification retrieval endpoint:** The backend creates notification records during watched-location evaluation, but there is currently no separate GET endpoint for retrieving all previously created notifications.

2. **No notification read/update endpoint:** There is currently no API endpoint for marking a notification as read.

3. **No watched-location deletion endpoint:** The current API does not provide an endpoint to remove a watched location.

4. **No watched-location update endpoint:** The current API does not provide an endpoint to edit a saved location or its alert threshold.

5. **No automatic alert scheduler:** Watched locations are evaluated when the frontend or another client calls `POST /api/watched/evaluate`. The backend does not currently run this evaluation automatically on a schedule.

6. **No external notification delivery:** Alerts are stored as database notification records. Email, SMS and push notification delivery are not implemented by these endpoints.

7. **Alert threshold is not enforced:** Although `alertThreshold` is stored for watched locations, the current evaluation logic does not use it to determine whether an alert should be created.

8. **Report retrieval limit:** `GET /api/reports` returns a maximum of 50 records and does not currently support pagination.

9. **Watched-location input validation:** The current controller does not explicitly validate all fields when creating a watched location. The frontend should send valid names and numeric coordinates.

10. **Flood report coordinate validation:** The report controller converts latitude and longitude to numbers but does not explicitly validate that they are valid coordinates. The frontend should validate them before submission.

11. **CORS:** CORS is enabled globally in the Express application, allowing cross-origin requests. The frontend should still use the correct API base URL.

12. **Health check scope:** `/api/health` checks whether the API responds; it does not confirm that PostgreSQL or Open-Meteo is available.

---

# 14. Environment Configuration

The backend requires the following environment variables:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_jwt_secret"
```

| Variable | Purpose |
|---|---|
| DATABASE_URL | PostgreSQL database connection |
| JWT_SECRET | Secret used to sign and verify JWT tokens |
| PORT | Optional server port; defaults to 5000 |

Do not expose the database connection string or JWT secret in frontend code.

---

# 15. External Services

The backend currently uses:

| Service | Purpose |
|---|---|
| Open-Meteo Geocoding API | Location search |
| OpenStreetMap Nominatim | Fallback location search |
| Open-Meteo Forecast API | Current weather and rainfall forecast |
| PostgreSQL | Application data storage |
| Prisma ORM | Database access and data management |

Weather forecast results are cached in the backend's memory for five minutes.

---

# 16. API Testing

The endpoints can be tested using Postman, Insomnia or a frontend application.

### Suggested testing order

1. `GET /api/health`
2. `POST /api/auth/register`
3. `POST /api/auth/login`
4. `GET /api/locations/search?q=Ikeja`
5. `GET /api/locations/risk?q=Ikeja`
6. `POST /api/reports`
7. `GET /api/reports`
8. `POST /api/watched`
9. `GET /api/watched`
10. `POST /api/watched/evaluate`
11. `PATCH /api/reports/:id/moderate` using an administrator account.

For protected endpoints, include the JWT obtained from login.

---

# 17. Live Application

**Production API and application:**

https://floodguard-ng-1.onrender.com

**Local development API:**

http://localhost:5000

**Health check:**

https://floodguard-ng-1.onrender.com/api/health

---

**End of API Documentation**
