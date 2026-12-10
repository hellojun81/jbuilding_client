import { render, screen, fireEvent } from '@testing-library/react';
import TaxAutomationSettings from './TaxAutomationSettings';
import { apiRequest } from './common';
jest.mock('./common',()=>({apiRequest:jest.fn()}));
const settings={enabled:false,notifyEnabled:false,renterCodes:[],adminPhone:'',revision:'rev',runnerEnabled:false,kakao:{configured:false},runs:[],notifications:[]};
beforeEach(()=>jest.resetAllMocks());
test('unconfigured runner and unapproved Kakao template cannot be enabled',async()=>{
 apiRequest.mockResolvedValueOnce(settings).mockResolvedValueOnce([{key_code:'1',name:'예향'}]);
 render(<TaxAutomationSettings/>);
 fireEvent.click(screen.getByRole('button',{name:/매월 자동 발행/}));
 const automatic=await screen.findByRole('checkbox',{name:'매월 자동 발행'});
 expect(automatic).toBeDisabled();
 expect(screen.getByRole('checkbox',{name:/발행 결과를 관리자 카카오톡/})).toBeDisabled();
 expect(screen.getByText(/승인된 관리자 전용 알림톡 템플릿이 필요합니다/)).toBeInTheDocument();
 expect(apiRequest).toHaveBeenCalledTimes(2);
});
test('selected tenant scope and admin number can be prepared with both toggles off',async()=>{
 apiRequest.mockResolvedValueOnce(settings).mockResolvedValueOnce([{key_code:'1',name:'예향'}]).mockResolvedValueOnce({...settings,renterCodes:['1'],adminPhone:'01012345678',revision:'new'});
 render(<TaxAutomationSettings/>);
 fireEvent.click(screen.getByRole('button',{name:/매월 자동 발행/}));
 fireEvent.click(await screen.findByRole('checkbox',{name:'예향'}));
 fireEvent.change(screen.getByLabelText('관리자 휴대폰 번호'),{target:{value:'01012345678'}});
 fireEvent.click(screen.getByRole('button',{name:'자동 발행·안내 설정 저장'}));
 await screen.findByText('설정을 저장했습니다.');
 expect(apiRequest).toHaveBeenLastCalledWith('/api/tax-invoices/automation',{method:'PUT',body:{enabled:false,notifyEnabled:false,adminPhone:'01012345678',renterCodes:['1'],revision:'rev',confirmation:undefined}});
});
