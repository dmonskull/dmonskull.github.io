#!/usr/bin/env python3
"""Write pinned.json from the repositories pinned on the GitHub profile.

GitHub only lists pins through its signed-in API, so this goes through the gh
CLI: `gh auth login` on this machine, or GH_TOKEN in a scheduled job.
"""

import json
import subprocess
import sys
from pathlib import Path

LOGIN = "dmonskull"
OUTPUT = Path(__file__).resolve().parent.parent / "pinned.json"

QUERY = """
query($login: String!) {
  user(login: $login) {
    pinnedItems(first: 6, types: REPOSITORY) {
      nodes {
        ... on Repository {
          name
          nameWithOwner
          owner { login }
          url
          description
          isPrivate
          stargazerCount
          forkCount
          primaryLanguage { name }
        }
      }
    }
  }
}
"""


def fetch():
    """Return the public pinned repositories, in the order the profile shows them."""
    result = subprocess.run(
        ["gh", "api", "graphql", "-f", f"login={LOGIN}", "-f", f"query={QUERY}"],
        capture_output=True,
        text=True,
        timeout=30,
    )
    if result.returncode != 0:
        raise RuntimeError(result.stderr.strip() or "gh api failed")

    user = json.loads(result.stdout)["data"]["user"]
    if user is None:
        raise RuntimeError(f"no GitHub user named {LOGIN}")

    repos = []
    for node in user["pinnedItems"]["nodes"]:
        # Signed in as the owner, GitHub also returns private pins. Keep those off the site.
        if not node or node["isPrivate"]:
            continue
        # Only my own repos. Pins of other people's repos are skipped.
        if node["owner"]["login"].lower() != LOGIN.lower():
            continue
        repos.append(
            {
                "name": node["name"],
                "url": node["url"],
                "description": node["description"] or "",
                "language": (node["primaryLanguage"] or {}).get("name", ""),
                "stars": node["stargazerCount"],
                "forks": node["forkCount"],
            }
        )
    return repos


def update():
    """Bring pinned.json up to date. Returns True if it changed."""
    text = json.dumps({"repos": fetch()}, indent=2, ensure_ascii=False) + "\n"
    if OUTPUT.exists() and OUTPUT.read_text(encoding="utf-8") == text:
        return False

    # Write beside the file, then swap, so a reader never sees half a file.
    draft = OUTPUT.with_name(OUTPUT.name + ".tmp")
    draft.write_text(text, encoding="utf-8")
    draft.replace(OUTPUT)
    return True


if __name__ == "__main__":
    try:
        changed = update()
    except Exception as error:
        sys.exit(f"Could not update pinned repos, kept the last copy: {error}")
    print("pinned.json updated" if changed else "pinned.json is already current")
