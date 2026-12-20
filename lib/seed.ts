import type { Store, Vendor, MenuItem, Order, Stage } from './model';
const photo = (id:string) => '/food/' + id + '.webp';
const photos = [
  photo('photo-1546069901-ba9599a7e63c'), photo('photo-1568901346375-23c9450c58cd'),
  photo('photo-1512621776951-a57141f2eefd'), photo('photo-1504674900247-0877df9cc836'),
  photo('photo-1565299624946-b28f40a0ae38'), photo('photo-1569718212165-3a8278d5f624'),
  photo('photo-1509042239860-f550ce710b93'), photo('photo-1528735602780-2552fd46c7af'),
  photo('photo-1490645935967-10de6ba17061'), photo('photo-1484723091739-30a097e8f929'),
  photo('photo-1547592180-85f173990554'), photo('photo-1567620905732-2d1ec7ab7445')
];
export function seed():Store {
  const station={id:'station-01',name:'Harbor Grid Station',lat:37.7897,lng:-122.3985,address:'Mission Street, San Francisco, CA'};
  const vendors:Vendor[]=[
    {id:'cafe',name:'Station Café',kind:'cafe',cuisine:'Café & brunch',lat:37.7897,lng:-122.3985,rating:4.9,minutes:12,fee:0,active:true},
    {id:'verde',name:'Verde Bowl Co.',kind:'restaurant',cuisine:'Healthy bowls',lat:37.8002,lng:-122.4102,rating:4.8,minutes:24,fee:3.5,active:true},
    {id:'ember',name:'Ember Street Kitchen',kind:'restaurant',cuisine:'American',lat:37.7812,lng:-122.4071,rating:4.7,minutes:28,fee:4,active:true},
    {id:'pizza',name:'Piazza 21',kind:'restaurant',cuisine:'Italian',lat:37.7954,lng:-122.3888,rating:4.8,minutes:26,fee:3.5,active:true},
    {id:'noodle',name:'Nori Noodle Bar',kind:'restaurant',cuisine:'Japanese',lat:37.7789,lng:-122.3944,rating:4.6,minutes:30,fee:4.5,active:true},
    {id:'taco',name:'Sol Tacos',kind:'restaurant',cuisine:'Mexican',lat:37.7855,lng:-122.4172,rating:4.7,minutes:25,fee:3,active:true},
    {id:'outside',name:'Bayview Garden',kind:'restaurant',cuisine:'Mediterranean',lat:37.728,lng:-122.392,rating:4.5,minutes:40,fee:6,active:true}
  ];
  const dishes:[string,string,string,number,boolean,number][]=[
    ['Green Energy Bowl','Bowls','Avocado, quinoa, edamame and citrus tahini.',14.5,true,0],
    ['Classic Charge Burger','Mains','Grilled beef, aged cheddar and house sauce.',16,false,1],
    ['Garden Crunch Salad','Fresh','Seasonal greens, herbs and toasted seeds.',12,true,2],
    ['Grilled Chicken Plate','Mains','Herb grilled chicken with roasted vegetables.',17.5,false,3],
    ['Margherita Pizza','Mains','Basil, fresh mozzarella and tomato.',15,true,4],
    ['Miso Ramen','Mains','Rich miso broth, noodles and soft egg.',16,false,5],
    ['Oat Milk Latte','Drinks','Double espresso with silky oat milk.',5.5,true,6],
    ['Turkey & Swiss Toastie','Sandwiches','Toasted sourdough with turkey and Swiss.',11.5,false,7],
    ['Harvest Bowl','Bowls','Roasted squash, grains and lemon dressing.',13.5,true,8],
    ['Avocado Toast','Brunch','Sourdough, smashed avocado and chili flakes.',10.5,true,9],
    ['Seasonal Soup','Fresh','Chef’s daily vegetable soup with sourdough.',8.5,true,10],
    ['Berry Pancakes','Brunch','Fluffy pancakes with berries and maple.',11,true,11],
    ['Egg & Cheddar Bun','Brunch','Folded eggs, cheddar and brioche.',9.5,true,9],
    ['Cold Brew','Drinks','Slow steeped coffee served over ice.',4.5,true,6],
    ['Teriyaki Chicken Bowl','Bowls','Ginger chicken, rice and crisp greens.',15,false,0],
    ['Roasted Veggie Wrap','Sandwiches','Grilled vegetables, hummus and greens.',11,true,7],
    ['Truffle Mushroom Pizza','Mains','Wild mushrooms, mozzarella and truffle oil.',18,true,4],
    ['Spicy Tantan Noodles','Mains','Sesame broth, chili and minced pork.',16.5,false,5],
    ['Smash Burger','Mains','Double patty, pickles and melted cheese.',17,false,1],
    ['Crispy Fish Tacos','Mains','Battered fish, slaw and lime crema.',14,false,3],
    ['Black Bean Tacos','Mains','Black beans, avocado and pico de gallo.',12.5,true,2],
    ['Power Greens Bowl','Bowls','Kale, chickpeas and avocado dressing.',14,true,0],
    ['Basil Pesto Pasta','Mains','Basil pesto, cherry tomatoes and parmesan.',15,true,4],
    ['Citrus Grain Bowl','Bowls','Farro, roasted citrus and fresh herbs.',13,true,8]
  ];
  const assignments=[1,2,1,2,3,4,0,0,1,0,0,0,0,0,1,0,3,4,2,5,5,1,3,6];
  const menu:MenuItem[]=dishes.map((d,i)=>({id:'item-'+(i+1),vendorId:vendors[assignments[i]].id,name:d[0],category:d[1],description:d[2],price:d[3],vegetarian:d[4],image:photos[d[5]],minutes:8+(i%5)*2,available:true}));
  const vehicles=[{registration:'EV 8241',color:'Pearl white',spotId:'A01',stationId:station.id,charging:'Charging'},
    {registration:'CD 3902',color:'Midnight blue',spotId:'A03',stationId:station.id,charging:'Charging'},
    {registration:'SF 1208',color:'Graphite',spotId:'A05',stationId:station.id,charging:'Connected'}];
  const now=Date.now();
  const orders:Order[]=(['preparing','ready','delivered'] as Stage[]).map((status,i)=>{
    const vendorId=['cafe','verde','ember'][i], item=menu.find(m=>m.vendorId===vendorId)!;
    const at=new Date(now-(i+1)*18*60000).toISOString();
    const history:Order['history']=[];
    const sequence:Stage[]=['placed','notified','accepted','preparing','ready','out','delivered'];
    const offsets=[0,.1,.2,1,12,14,16];
    for(const [index,s] of sequence.entries()){history.push({status:s,at:new Date(new Date(at).getTime()+offsets[index]*60000).toISOString()}); if(s===status)break;}
    return {id:'CD-DEMO0'+(i+1),vendorId,vehicle:vehicles[i],lines:[{itemId:item.id,name:item.name,price:item.price,quantity:1}],instructions:'',fee:vendors.find(v=>v.id===vendorId)!.fee,total:item.price+vendors.find(v=>v.id===vendorId)!.fee,otp:String(4100+i),verified:status==='delivered',status,createdAt:at,updatedAt:history[history.length-1].at,history};
  });
  return {station,spots:Array.from({length:8},(_,i)=>({id:'A0'+(i+1),stationId:station.id,occupied:[0,2,4].includes(i)})),vendors,menu,orders,vehicles,revision:1};
}
