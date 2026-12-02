// Copies ONLY email and phone from private/contact.json into src/data/contact.public.json,
// and only when the owner has set "approvedForPublication": true. Date of birth is never copied.
import fs from 'node:fs/promises';

const out = new URL('../src/data/contact.public.json', import.meta.url);
let priv = {};
try {
  priv = JSON.parse(await fs.readFile(new URL('../private/contact.json', import.meta.url), 'utf8'));
} catch {
  console.log('private/contact.json not found — contact details stay unpublished.');
}

const approved = priv.approvedForPublication === true;
const pub = approved
  ? {approved: true, email: priv.email || null, phone: priv.phone || null}
  : {approved: false, email: null, phone: null};

await fs.writeFile(out, JSON.stringify(pub, null, 2) + '\n');
console.log(approved ? 'Contact details approved — email/phone written to public data.' : 'Not approved — public contact data cleared.');
