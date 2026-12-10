import React, { useEffect, useState } from 'react';
import { Accordion, AccordionSummary, AccordionDetails, Alert, Box, Button, Checkbox, FormControlLabel, Stack, Switch, TextField, Typography } from '@mui/material';
import { apiRequest } from './common';
const notificationLabels={disabled:'알림 꺼짐',submitted:'카카오 발송 접수',queued:'처리 중·확인 필요',unknown:'알림 결과 확인 필요',unconfigured:'알림 설정 미완료'};
export default function TaxAutomationSettings() {
 const [config,setConfig]=useState(null),[renters,setRenters]=useState([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState(''),[refresh,setRefresh]=useState(0);
 useEffect(()=> {
  let active=true;setBusy(true);setError('');
  Promise.all([apiRequest('/api/tax-invoices/automation'),apiRequest('/api/renters?view=contracts')])
   .then(([settings,rows])=>{if(active){setConfig(settings);setRenters(rows);}})
   .catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setBusy(false);});
  return()=>{active=false;};
 },[refresh]);
 const change=(key,value)=>{setConfig(current=>({...current,[key]:value}));setMessage('');};
 const save=async()=> {
  if(config.enabled&&!window.confirm(`매월 1일 오전 9시(한국시간)에 선택한 ${config.renterCodes.length}개 거래처의 전월 저장 청구서로 전자(세금)계산서를 실제 발행하도록 설정하시겠습니까? 팝빌 발행 요금이 발생할 수 있습니다. 수납 여부와 관계없이 검증된 미발행 청구서가 대상입니다.`))return;
  setBusy(true);setError('');setMessage('');
  try {
   const result=await apiRequest('/api/tax-invoices/automation',{method:'PUT',body:{enabled:config.enabled,notifyEnabled:config.notifyEnabled,adminPhone:config.adminPhone,renterCodes:config.renterCodes,revision:config.revision,confirmation:config.enabled?'ENABLE_MONTHLY_TAX':undefined}});
   setConfig(current=>({...current,...result}));setMessage('설정을 저장했습니다.');
  }catch(e){setError(e.message);}finally{setBusy(false);}
 };
 return <Accordion sx={{mb:2,border:'1px solid #dce3eb',boxShadow:'none'}}>
  <AccordionSummary aria-controls="tax-automation-settings" id="tax-automation-heading"><Typography fontWeight={700} sx={{fontSize:14}}>매월 자동 발행 · 관리자 카카오 안내 {config ? `(${config.enabled?'자동 발행 켜짐':'자동 발행 꺼짐'})` : ''} ▾</Typography></AccordionSummary>
  <AccordionDetails id="tax-automation-settings">
   {error&&<Alert severity="error" sx={{mb:1}}>{error}</Alert>}{message&&<Alert severity="success" sx={{mb:1}}>{message}</Alert>}
   {config&&<>
    <Typography variant="body2" gutterBottom>매월 1일 오전 9시(한국시간)에 전월 청구서를 발행합니다. 예: 1월 1일 → 12월분. 상단 조회 월과 관계없이 적용됩니다.</Typography>
    <Alert severity="info" sx={{mb:1}}>저장된 청구서만 대상입니다. 신규 청구서는 자동 생성하지 않습니다. 금액 불일치·기발행·처리 중인 건은 자동 발행하지 않으며, 실행 내역에서 확인할 수 있습니다. 수납 여부는 발행 조건에 포함하지 않습니다.</Alert>
    {!config.runnerEnabled&&<Alert severity="warning">현재 서버의 자동 실행 기능이 꺼져 있습니다. 운영 서버에서 스케줄러를 활성화한 후 자동 발행을 켤 수 있습니다.</Alert>}
    <FormControlLabel control={<Switch checked={config.enabled} disabled={busy||!config.runnerEnabled} onChange={e=>change('enabled',e.target.checked)}/>} label="매월 자동 발행"/>
    <Typography variant="subtitle2">자동 발행 대상 거래처 ({config.renterCodes.length}개)</Typography>
    <Box sx={{display:'grid',gridTemplateColumns:{xs:'1fr',sm:'1fr 1fr'},maxHeight:240,overflowY:'auto',mb:2}}>
     {renters.map(row=>{const code=String(row.key_code || '');return <FormControlLabel key={code} sx={{minWidth:0,'& .MuiFormControlLabel-label':{fontSize:12,overflowWrap:'anywhere'}}} control={<Checkbox size="small" checked={config.renterCodes.includes(code)} disabled={busy} onChange={e=>change('renterCodes',e.target.checked?[...config.renterCodes,code]:config.renterCodes.filter(value=>value!==code))}/>} label={`${row.name}${row.address?` (${row.address})`:''}`}/>;})}
    </Box>
    <FormControlLabel control={<Switch checked={config.notifyEnabled} disabled={busy||!config.kakao.configured} onChange={e=>change('notifyEnabled',e.target.checked)}/>} label="발행 결과를 관리자 카카오톡으로 안내 (자동·수동 발행)"/>
    <TextField fullWidth size="small" label="관리자 휴대폰 번호" value={config.adminPhone} disabled={busy} onChange={e=>change('adminPhone',e.target.value)} inputProps={{maxLength:15}} sx={{my:1}}/>
    {!config.kakao.configured&&<Alert severity="warning" sx={{mb:1}}>승인된 관리자 전용 알림톡 템플릿이 필요합니다. 설정 전에는 카카오 안내를 켤 수 없습니다.{config.kakao.templateError&&` ${config.kakao.templateError}`}</Alert>}
    <Typography variant="caption" display="block" color="text.secondary">카카오 안내는 발행 결과 요약이며 국세청 전송 완료 안내와 다릅니다. 발송 접수 후 실제 수신 여부는 팝빌에서 확인해 주세요. 실행 중에 설정을 끄더라도 이미 시작한 발행은 취소되지 않습니다.</Typography>
    <Stack direction="row" spacing={1} sx={{my:2}}><Button variant="contained" disabled={busy} onClick={save}>자동 발행·안내 설정 저장</Button><Button disabled={busy} onClick={()=>setRefresh(value=>value+1)}>새로고침</Button></Stack>
    <Typography variant="subtitle2">최근 자동 실행 내역</Typography>
    {!config.runs.length&&<Typography variant="body2" color="text.secondary">실행 내역이 없습니다.</Typography>}
    {config.runs.map(run=><Box key={run.run_key} sx={{p:1,my:1,bgcolor:'grey.50',borderRadius:1,fontSize:12}}>
     <strong>{run.run_key} 실행 · {run.status==='running'?'실행 중·장시간 지속 시 확인 필요':run.status==='completed'?'완료':'확인 필요'}</strong>
     {run.outcome&&<Typography variant="caption" display="block">발행 성공 {run.outcome.successCount}건 · 실패/확인 필요 {run.outcome.failedCount}건 · 제외 {run.outcome.skippedCount}개 거래처</Typography>}
     {run.error_message&&<Typography variant="caption" color="error">{run.error_message}</Typography>}
     <Typography variant="caption" display="block">{notificationLabels[run.notify_status]||'알림 대기·확인 필요'}</Typography>
     {run.outcome?.outcomes?.map((item,index)=><Typography key={index} variant="caption" display="block">{renters.find(row=>String(row.key_code)===item.renterCode)?.name||item.renterCode}: {item.reason|| (item.status==='issued'?'발행 완료':'발행 결과 확인 필요')}</Typography>)}
    </Box>)}
    <Typography variant="subtitle2" sx={{mt:2}}>최근 관리자 알림 내역</Typography>
    {!config.notifications.length&&<Typography variant="body2" color="text.secondary">알림 내역이 없습니다.</Typography>}
    {config.notifications.map(item=><Typography key={item.id} variant="caption" display="block" sx={{overflowWrap:'anywhere'}}>{new Date(item.created_at).toLocaleString('ko-KR')} · {notificationLabels[item.status]||item.status}{item.receipt?` · 접수번호 ${item.receipt}`:''}{item.error_message?` · ${item.error_message}`:''}</Typography>)}
   </>}
  </AccordionDetails>
 </Accordion>;
}
