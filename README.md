# Job Search App

Automated job search application that proactively searches for jobs and notifies you of new opportunities.

## Features

- Automated job searches using multiple APIs (Adzuna, Reed.co.uk)
- Customizable search criteria and filters
- Real-time notifications for new job postings
- Job history and application tracking
- Modern React frontend with Express.js backend

## Setup

1. Clone and install dependencies:
```bash
cd job-search-app
npm run install-all
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your API keys
```

3. Get API keys:
- **Adzuna API**: Register at https://developer.adzuna.com/
- **Reed API**: Register at https://www.reed.co.uk/developers/

4. Start the application:
```bash
npm run dev
```

## API Keys Required

- Adzuna API (free tier available)
- Reed.co.uk API (free)

## Tech Stack

- **Frontend**: React with TypeScript
- **Backend**: Node.js with Express
- **Database**: SQLite
- **APIs**: Adzuna, Reed.co.uk