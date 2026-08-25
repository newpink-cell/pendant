p='lib/social.ts'; s=open(p).read()
s=s.replace("  const { data } = await supabase.storage.from('exposures').createSignedUrls(paths, 3600);",
"  const { data, error } = await supabase.storage.from('exposures').createSignedUrls(paths, 3600);\n  console.log('SIGN', paths.length, 'err', error?.message, 'got', data?.length, data?.[0]?.signedUrl?.slice(0,90));",1)
open(p,'w').write(s); print('ok')