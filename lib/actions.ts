import type { Stage, Vehicle, Vendor } from './model';
export type Action =
  | {type:'place'; vehicle:Vehicle; items:{id:string;quantity:number}[]; instructions:string}
  | {type:'advance'; id:string; status:Stage; otp?:string; reason?:string}
  | {type:'verify'; id:string; otp:string}
  | {type:'spot'; id:string; occupied:boolean}
  | {type:'addSpot'; id:string}
  | {type:'vendor'; vendor:Vendor}
  | {type:'menuAvailability'; id:string; available:boolean}
  | {type:'addMenu'; vendorId:string; name:string; category:string; price:number; vegetarian:boolean; minutes:number};
