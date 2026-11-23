import { render, screen, fireEvent } from '@testing-library/react';
import ContractManagement from './ContractManagement';
import { apiRequest } from './common';
import store from './store';
jest.mock('./common',()=>({apiRequest:jest.fn()}));
test('searches private notes and opens the existing contract editor',async()=>{
 apiRequest.mockResolvedValue([{name:'예향',address:'101호',internal_note:'전화 확인 예정'},{name:'다른 업체',address:'102호',internal_note:''}]);
 render(<ContractManagement/>);
 await screen.findByText('예향 (101호)');
 fireEvent.change(screen.getByLabelText('업체명·호실·관리자 비고 검색'),{target:{value:'전화 확인'}});
 expect(screen.queryByText('다른 업체 (102호)')).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'계약정보 수정'}));
 expect(store.getState().contentPop).toEqual({value:'예향',title:'계약정보'});
});
