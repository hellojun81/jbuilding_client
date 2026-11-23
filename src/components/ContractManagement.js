import React, { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Chip, Stack, TextField, Typography } from '@mui/material';
import { apiRequest } from './common';
import store, { setCurrentName } from './store';
import CountSummary from './CountSummary';
const methods = {email:'이메일',sms:'문자',kakao:'카카오',email_sms:'이메일+문자'};
const date = value => value ? String(value).slice(0,10) : '-';
export default function ContractManagement() {
 const [rows,setRows]=useState([]), [search,setSearch]=useState(''), [busy,setBusy]=useState(true), [error,setError]=useState(''), [refresh,setRefresh]=useState(0);
 const request = useRef(0);
 useEffect(()=> {
  let active=true;
  const load=async()=> {
   const id=++request.current;setBusy(true);setError('');
   try {const data=await apiRequest('/api/renters?view=contracts');if(active && id===request.current)setRows(data);}
   catch(e){if(active && id===request.current)setError(e.message);}
   finally{if(active && id===request.current)setBusy(false);}
  };
  load();const unsubscribe=store.subscribe(load);
  return ()=>{active=false;unsubscribe();request.current++;};
 },[refresh]);
 const filtered=rows.filter(r=>[r.name,r.address,r.internal_note].some(value=>String(value||'').toLowerCase().includes(search.toLowerCase())));
 const open=name=>store.dispatch(setCurrentName({value:name,title:'계약정보'}));
 return <Box sx={{py:2}}>
  <Stack direction="row" sx={{gap:1,alignItems:'center',flexWrap:'wrap',mb:2}}>
   <Typography variant="h6" sx={{flex:1}}>계약 정보 관리</Typography>
   <Button disabled={busy} onClick={()=>setRefresh(v=>v+1)}>새로고침</Button>
   <Button variant="contained" onClick={()=>store.dispatch(setCurrentName({value:'선택',title:'임차인추가'}))}>거래처 추가</Button>
  </Stack>
  <Typography variant="body2" color="text.secondary" sx={{mb:2}}>조회 월과 관계없이 현재 거래 중인 계약을 표시합니다. 계약정보와 관리자 전용 비고는 계약정보 수정에서 관리하세요.</Typography>
  <TextField fullWidth size="small" label="업체명·호실·관리자 비고 검색" value={search} onChange={e=>setSearch(e.target.value)}/>
  <CountSummary loading={busy||Boolean(error)} items={[{label:'전체 계약',count:rows.length},{label:'검색 결과',count:filtered.length},{label:'수신방법 미설정',count:rows.filter(r=>!r.bill_delivery_method).length}]}/>
  {error&&<Alert severity="error">{error}</Alert>}
  {busy&&<Typography>계약정보 조회 중…</Typography>}
  {!busy&&!error&&filtered.length===0&&<Alert severity="info">조회 조건에 맞는 계약이 없습니다.</Alert>}
  <Box sx={{display:'grid',gridTemplateColumns:{xs:'minmax(0, 1fr)',md:'repeat(2,minmax(0,1fr))'},gap:1.5}}>
   {filtered.map(row=><Box key={row.name} sx={{p:2,bgcolor:'#fff',border:'1px solid #dce3eb',borderRadius:2,minWidth:0,overflowWrap:'anywhere'}}>
    <Typography fontWeight={700}>{row.name}{row.address?` (${row.address})`:''}</Typography>
    <Typography variant="caption" color="text.secondary">{row.building_name} · 계약 {date(row.start_date)} ~ {date(row.end_date)}</Typography>
    <Typography variant="body2" sx={{mt:1}}>{row.tel||'연락처 미등록'} · {row.email||'이메일 미등록'}</Typography>
    <Chip size="small" sx={{my:1}} label={`청구서 수신: ${methods[row.bill_delivery_method]||'미설정'}`}/>
    <Box sx={{p:1.5,bgcolor:'#fff8e8',borderRadius:1,mb:1}}><Typography variant="caption" color="text.secondary">관리자 전용 비고</Typography><Typography variant="body2" sx={{whiteSpace:'pre-wrap'}}>{row.internal_note||'등록된 비고가 없습니다.'}</Typography></Box>
    <Button variant="outlined" size="small" onClick={()=>open(row.name)}>계약정보 수정</Button>
   </Box>)}
  </Box>
 </Box>;
}
