import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Octokit } from '@octokit/rest';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN
});

const owner = process.env.GITHUB_OWNER;
const repo = process.env.GITHUB_REPO;
const githubPath = 'data/json/resources.json';
const localPath = path.join(process.cwd(), 'data', 'json', 'resources.json');

// GitHub-as-CMS only when the repo is actually configured; otherwise the admin
// panel falls back to the local data file so it still works offline / locally.
const githubConfigured = () => !!(process.env.GITHUB_TOKEN && owner && repo);

async function getResourcesFromGitHub() {
  const { data } = await octokit.repos.getContent({
    owner,
    repo,
    path: githubPath,
  });
  return { resources: JSON.parse(Buffer.from(data.content, 'base64').toString('utf8')), sha: data.sha };
}

function getLocalResources() {
  return JSON.parse(fs.readFileSync(localPath, 'utf8'));
}

// Returns { resources, sha } — sha is null when reading the local file.
async function readResources() {
  if (githubConfigured()) {
    try {
      return await getResourcesFromGitHub();
    } catch (error) {
      console.error('Error fetching resources from GitHub, falling back to local file:', error.message);
    }
  }
  return { resources: getLocalResources(), sha: null };
}

async function writeResources(resources, sha, message) {
  if (githubConfigured() && sha) {
    await octokit.repos.createOrUpdateFileContents({
      owner,
      repo,
      path: githubPath,
      message,
      content: Buffer.from(JSON.stringify(resources, null, 2)).toString('base64'),
      sha,
    });
  } else {
    // No GitHub repo configured: write the local data file directly (local / self-host only).
    fs.writeFileSync(localPath, JSON.stringify(resources, null, 2) + '\n', 'utf8');
  }
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const source = searchParams.get('source');
  const category = searchParams.get('category');
  const includeDeleted = searchParams.get('includeDeleted') === 'true';

  try {
    const { resources: all } = await readResources();
    let resources = all;

    // Filter out deleted resources unless explicitly requested
    if (!includeDeleted) {
      resources = resources.filter(resource => !resource.deleted);
    }

    // Filter by category if specified
    if (category) {
      resources = resources.filter(resource => resource.category === category);
    }

    return NextResponse.json(resources);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch resources' }, { status: 500 });
  }
}

export async function POST(req) {
  // Double-check authentication (belt and suspenders approach)
  const { verifyRequestAuth } = await import('@/lib/auth');
  if (!verifyRequestAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const updatedResources = await req.json();

  try {
    const { sha } = await readResources();
    await writeResources(updatedResources, sha, 'Update resources');
    return NextResponse.json(updatedResources);
  } catch (error) {
    console.error('Error updating resources:', error);
    return NextResponse.json({ error: 'Failed to update resources' }, { status: 500 });
  }
}

// Soft delete (mark as deleted)
export async function DELETE(req) {
  const { verifyRequestAuth } = await import('@/lib/auth');
  if (!verifyRequestAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const index = searchParams.get('index');

  if (index === null) {
    return NextResponse.json({ error: 'Index is required' }, { status: 400 });
  }

  try {
    const { resources, sha } = await readResources();
    const resourceIndex = parseInt(index);
    if (resourceIndex >= 0 && resourceIndex < resources.length) {
      resources[resourceIndex] = {
        ...resources[resourceIndex],
        deleted: true,
        deletedAt: new Date().toISOString()
      };

      await writeResources(resources, sha, `Soft delete resource: ${resources[resourceIndex].name}`);
      return NextResponse.json({ message: 'Resource moved to trash' });
    }

    return NextResponse.json({ error: 'Invalid index' }, { status: 400 });
  } catch (error) {
    console.error('Error deleting resource:', error);
    return NextResponse.json({ error: 'Failed to delete resource' }, { status: 500 });
  }
}

// Restore or permanently delete
export async function PATCH(req) {
  const { verifyRequestAuth } = await import('@/lib/auth');
  if (!verifyRequestAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { index, action } = await req.json();

  if (index === null || !action) {
    return NextResponse.json({ error: 'Index and action are required' }, { status: 400 });
  }

  try {
    const { resources, sha } = await readResources();
    const resourceIndex = parseInt(index);

    if (action === 'restore') {
      if (resourceIndex >= 0 && resourceIndex < resources.length) {
        resources[resourceIndex] = {
          ...resources[resourceIndex],
          deleted: false,
          deletedAt: undefined
        };

        await writeResources(resources, sha, `Restore resource: ${resources[resourceIndex].name}`);
        return NextResponse.json({ message: 'Resource restored' });
      }
    } else if (action === 'permanentDelete') {
      if (resourceIndex >= 0 && resourceIndex < resources.length) {
        const deletedResource = resources[resourceIndex];
        resources.splice(resourceIndex, 1);
        await writeResources(resources, sha, `Permanently delete resource: ${deletedResource.name}`);
        return NextResponse.json({ message: 'Resource permanently deleted' });
      }
    }

    return NextResponse.json({ error: 'Invalid action or index' }, { status: 400 });
  } catch (error) {
    console.error('Error in PATCH:', error);
    return NextResponse.json({ error: 'Operation failed' }, { status: 500 });
  }
}
