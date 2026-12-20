import Customer from '@/components/customer';
export default async function CustomerPage({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}){
  const q=await searchParams;
  return <Customer key={[q.station,q.spot,q.scan].join(':')} station={q.station} spot={q.spot} scanned={q.scan==='1'}/>;
}
