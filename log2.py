p='lib/social.ts'; s=open(p).read()
s=s.replace("  const { data } = await supabase.storage.from('exposures').createSignedUrls(paths, 3600);",
"  const { data, error } = await supabase.storage.from('exposures').createSignedUrls(paths, 3600);\n  console.log('SIGN want', paths.length, 'got', data?.length, 'err', error?.message, JSON.stringify(data?.slice(0,2)));",1)
open(p,'w').write(s); print('ok')