import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
const main = async () => {
  const passwordHash = await bcrypt.hash('EventHub@2026', 12);
  const org = await prisma.organization.upsert({where:{email:'demo@eventhub.app'},update:{},create:{name:'Acme Conferences',email:'demo@eventhub.app',phone:'+91 98765 43210',description:'Creating meaningful event experiences.',passwordHash}});
  const existing = await prisma.event.findUnique({where:{slug:'future-of-ai-summit-2027'}});
  if (!existing) await prisma.event.create({data:{organizationId:org.id,name:'Future of AI Summit 2027',slug:'future-of-ai-summit-2027',description:'A full-day gathering of builders, researchers and leaders shaping the next era of artificial intelligence.',category:'Technology',eventDate:new Date('2027-01-18T00:00:00Z'),startTime:'09:00',venue:'Bengaluru International Centre',mode:'OFFLINE',contactEmail:'hello@acmeconf.com',capacity:400,status:'PUBLISHED',pageConfig:{sections:['About the Event','Schedule','Speakers','Venue Details','FAQs']},formConfig:[{label:'Full name',type:'TEXT',required:true},{label:'Email address',type:'EMAIL',required:true},{label:'Phone number',type:'PHONE',required:true}],tickets:{create:[{name:'General Access',quantity:300},{name:'Student Pass',quantity:100}]}}});
  console.log('Seed complete. Demo login: demo@eventhub.app / EventHub@2026');
};
main().catch(e=>{console.error(e);process.exit(1)}).finally(()=>prisma.$disconnect());
