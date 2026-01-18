#!/usr/bin/env node

// Function to fetch user events from GitHub API
async function fetchUserEvents(username) {

    // GitHub API endpoint for user events
    const response = await fetch(
        `https://api.github.com/users/${username}/events`,
        {
        headers: {
            "User-Agent": "node.js",
        },
        },
    );

    // Handle HTTP errors
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error("User not found. Please check the username.");
        } else {
            throw new Error(`Error fetching data: ${response.status}`);
        }
    }

    return response.json();
}

//  Function to format and display events
function formatEvents(events) {
  if (events.length === 0) {
    console.log("No recent activity found.");
    return;
  }

  events.forEach(event => {
    console.log("- " + formatEvent(event));
  });
}

// Helper function to format a single event
function formatEvent(event) {
    const repo = event.repo?.name ?? "an unknown repository";

    // Format based on event type
    switch (event.type) {
    case "PushEvent": {
      const commits = Array.isArray(event.payload?.commits)
        ? event.payload.commits.length
        : 0;
      return `Pushed ${commits} commit(s) to ${repo}`;
    }
    case "IssuesEvent":
      return `Opened an issue in ${repo}`;

    case "WatchEvent":
      return `Starred ${repo}`;

    case "ForkEvent":
      return `Forked ${repo}`;

    case "CreateEvent": {
      const refType = event.payload?.ref_type ?? "repository";
      return `Created ${refType} in ${repo}`;
    }

    default:
      return `${event.type.replace("Event", "")} in ${repo}`;
  }
}

// Get the GitHub username from command line arguments
const args = process.argv.slice(2);
const username = args[0];

// validate input
if (!username) {
    console.error("Please provide a GitHub username.");
    process.exit(1);
}

//  Fetch and display user events
fetchUserEvents(username)
  .then(formatEvents)
  .catch(error => {
    console.error("Error:", error.message);
    process.exit(1);
  });



