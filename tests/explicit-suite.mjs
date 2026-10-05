export function explicitSuite(label) {
  const args = process.argv.slice(2);
  if (!args.length || args.includes('--list')) {
    console.log(`${label}: fixed suite, outside routine CI. Use --all. Focused drawing: npm run validate:effect -- --case=ID`);
    process.exit(0);
  }
  if (args.includes('--all') && args.length === 1) return;
  throw new Error(`${label}: expected --all; use --list`);
}
