import { mkdir, writeFile } from 'node:fs/promises';
const ids=[
  'photo-1546069901-ba9599a7e63c','photo-1568901346375-23c9450c58cd',
  'photo-1512621776951-a57141f2eefd','photo-1504674900247-0877df9cc836',
  'photo-1565299624946-b28f40a0ae38','photo-1569718212165-3a8278d5f624',
  'photo-1509042239860-f550ce710b93','photo-1528735602780-2552fd46c7af',
  'photo-1490645935967-10de6ba17061','photo-1484723091739-30a097e8f929',
  'photo-1547592180-85f173990554','photo-1567620905732-2d1ec7ab7445'
];
await mkdir('public/food',{recursive:true});
await Promise.all(ids.map(async id => {
  const res=await fetch('https://images.unsplash.com/'+id+'?fit=crop&w=900&q=82&fm=webp',{signal:AbortSignal.timeout(20000)});
  if(!res.ok)throw new Error('Image unavailable: '+id+' ('+res.status+')');
  await writeFile('public/food/'+id+'.webp',Buffer.from(await res.arrayBuffer()));
  console.log('Saved '+id);
}));
