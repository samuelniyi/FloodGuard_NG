# FloodGuard NG

FloodGuard NG is a web application for checking location-based flood
risk in Nigeria. It combines weather forecast information with recent
community flood reports to help users understand potential flood
conditions.

## Live Application

[Visit FloodGuard NG](https://floodguard-ng.onrender.com)

## Local

http://localhost:500

## Features

-   Search for locations.
-   View weather information and forecast data.
-   Calculate flood risk using weather conditions and recent flood
    reports.
-   Support community flood reporting.

## Technology Stack

-   Node.js
-   Express
-   PostgreSQL
-   Prisma ORM
-   Open-Meteo weather API
-   HTML, CSS and JavaScript

## Run Locally

1.  Clone the repository:

    ``` bash
    git clone https://github.com/samuelniyi/FloodGuard_NG.git
    cd FloodGuard_NG
    ```

2.  Install dependencies:

    ``` bash
    npm install
    ```

3.  Create a `.env` file and configure the required environment
    variables:

    ``` env
    DATABASE_URL="your_postgresql_connection_string"
    JWT_SECRET="your_jwt_secret"
    ```

4.  Generate the Prisma Client and apply database migrations:

    ``` bash
    npx prisma generate
    npx prisma migrate deploy
    ```

5.  Start the application:

    ``` bash
    npm run start
    ```

Open the local URL printed in your terminal.

## Weather Data

Weather and forecast information is retrieved from the [Open-Meteo
API](https://open-meteo.com/).

## License

No license has been specified for this project.
