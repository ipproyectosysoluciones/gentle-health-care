#!/usr/bin/env node
// PR Size Check Script - Golden Rule: ≤ 400 lines
// Used by .github/workflows/ci.yml

import { execSync } from 'node:child_process';
import { exit } from 'node:process';

const LIMIT = 400;

try {
  // Get diff stats for PR
  const baseRef = process.env.BASE_REF || 'main';
  const headRef = process.env.HEAD_REF || 'HEAD';
  
  const diffOutput = execSync(`git diff --numstat ${baseRef}...${headRef}`, { encoding: 'utf8' });
  
  let totalAdded = 0;
  let totalRemoved = 0;
  
  for (const line of diffOutput.trim().split('\n')) {
    if (!line) continue;
    const [added, removed] = line.split('\t').map(Number);
    if (!isNaN(added)) totalAdded += added;
    if (!isNaN(removed)) totalRemoved += removed;
  }
  
  const totalChanged = totalAdded + totalRemoved;
  
  console.log(`📊 PR Stats: +${totalAdded} -${totalRemoved} = ${totalChanged} lines`);
  console.log(`📏 Limit: ${LIMIT} lines`);
  
  if (totalChanged > LIMIT) {
    console.error(`❌ PR size exceeds ${LIMIT} lines (${totalChanged} changed)`);
    console.error('This PR must be split into chained PRs per the golden rule.');
    exit(1);
  }
  
  console.log(`✅ PR size ${totalChanged} ≤ ${LIMIT}`);
  exit(0);
  
} catch (error) {
  console.error('Failed to check PR size:', error.message);
  exit(1);
}