// import 'dotenv/config';
// import express from 'express';
// import cors from 'cors';
// import helmet from 'helmet';
// import rateLimit from 'express-rate-limit';
// import bcrypt from 'bcryptjs';
// import jwt from 'jsonwebtoken';
// import multer from 'multer';
// import path from 'node:path';
// import { fileURLToPath } from 'node:url';
// import { randomBytes } from 'node:crypto';
// import nodemailer from 'nodemailer';
// import { PrismaClient } from '@prisma/client';
// import { z } from 'zod';

// const __dirname = path.dirname(fileURLToPath(import.meta.url));
// const app = express();
// const prisma = new PrismaClient();
// const PORT = process.env.PORT || 4000;
// const JWT_SECRET = process.env.JWT_SECRET;
// if (!JWT_SECRET) console.warn('JWT_SECRET is missing. Set it in .env before production use.');
// app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));
// app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
// app.use(express.json({ limit: '1mb' }));
// app.use('/uploads', express.static(path.resolve('uploads')));
// app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
// const upload = multer({ dest: 'uploads/', limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (_, f, cb) => cb(null, /image\/(png|jpeg|webp)/.test(f.mimetype)) });
// const asyncHandler = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
// const sign = org => jwt.sign({ sub: org.id, email: org.email }, JWT_SECRET, { expiresIn: '7d' });
// //const auth = asyncHandler(async (req,res,next) => { const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,''); if(!token) return res.status(401).json({error:'Authentication required'}); try { const payload=jwt.verify(token,JWT_SECRET); const org=await prisma.organization.findUnique({where:{id:payload.sub}}); if(!org||!org.isActive) return res.status(401).json({error:'Account unavailable'}); req.org=org; next(); } catch { return res.status(401).json({error:'Invalid or expired session'}); } });

// const auth = asyncHandler(async (req, res, next) => {
//   const token = (req.headers.authorization || "").replace(
//     /^Bearer\s+/i,
//     ""
//   );

//   if (!token) {
//     return res.status(401).json({
//       error: "Authentication required",
//     });
//   }

//   let payload;

//   // Step 1: Verify JWT separately
//   try {
//     payload = jwt.verify(token, JWT_SECRET);
//   } catch (error) {
//     console.error("JWT verification failed:", error.message);

//     return res.status(401).json({
//       error: "Invalid or expired session",
//     });
//   }

//   // Step 2: Check organization in database
//   // Database errors will now reach the global error handler
//   const org = await prisma.organization.findUnique({
//     where: {
//       id: payload.sub,
//     },
//   });

//   if (!org || !org.isActive) {
//     return res.status(401).json({
//       error: "Account unavailable",
//     });
//   }

//   req.org = org;
//   next();
// });

// const eventInput = z.object({ name:z.string().trim().min(3).max(120), slug:z.string().trim().min(3).max(140).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), description:z.string().min(10).max(10000), category:z.string().min(2), eventDate:z.coerce.date(), startTime:z.string().optional(), endTime:z.string().optional(), venue:z.string().optional(), mode:z.enum(['ONLINE','OFFLINE']).default('OFFLINE'), capacity:z.number().int().positive().max(100000), contactEmail:z.string().email().optional(), organizerName: z.string().optional(), pageConfig:z.any().optional(), formConfig:z.array(z.any()).optional(), tickets:z.array(z.object({name:z.string().min(1),quantity:z.number().int().positive()})).min(1) });

// const registrationFieldSchema = z.object({
//   id: z.string().trim().min(1).max(80),
//   label: z.string().trim().min(1).max(100),
//   type: z.enum([
//     "TEXT",
//     "TEXTAREA",
//     "EMAIL",
//     "PHONE",
//     "NUMBER",
//     "DROPDOWN",
//     "RADIO",
//     "CHECKBOX",
//     "DATE",
//   ]),
//   required: z.boolean().default(false),
//   placeholder: z.string().max(150).optional().default(""),
//   options: z.array(z.string().trim().min(1).max(100))
//     .max(30)
//     .optional()
//     .default([]),
// });

// const registrationFormSchema = z
//   .array(registrationFieldSchema)
//   .max(30)
//   .superRefine((fields, ctx) => {
//     const ids = new Set();

//     fields.forEach((field, index) => {
//       if (ids.has(field.id)) {
//         ctx.addIssue({
//           code: z.ZodIssueCode.custom,
//           path: [index, "id"],
//           message: "Field IDs must be unique.",
//         });
//       }

//       ids.add(field.id);

//       if (
//         ["DROPDOWN", "RADIO", "CHECKBOX"].includes(field.type) &&
//         field.options.length === 0
//       ) {
//         ctx.addIssue({
//           code: z.ZodIssueCode.custom,
//           path: [index, "options"],
//           message: "At least one option is required for this field type.",
//         });
//       }
//     });
//   });


  
// app.get('/api/health', (_,res)=>res.json({status:'ok',service:'EventHub API'}));
// app.post('/api/auth/register', asyncHandler(async(req,res)=>{const schema=z.object({name:z.string().min(2),email:z.string().email(),phone:z.string().optional(),password:z.string().min(8),description:z.string().optional()});const data=schema.parse(req.body);const exists=await prisma.organization.findUnique({where:{email:data.email.toLowerCase()}});if(exists)return res.status(409).json({error:'An account with this email already exists'});const org=await prisma.organization.create({data:{name:data.name,email:data.email.toLowerCase(),phone:data.phone,description:data.description,passwordHash:await bcrypt.hash(data.password,12)}});res.status(201).json({token:sign(org),organization:{id:org.id,name:org.name,email:org.email}});}));
// app.post('/api/auth/login', asyncHandler(async(req,res)=>{const data=z.object({email:z.string().email(),password:z.string().min(1)}).parse(req.body);const org=await prisma.organization.findUnique({where:{email:data.email.toLowerCase()}});if(!org||!await bcrypt.compare(data.password,org.passwordHash))return res.status(401).json({error:'Invalid email or password'});if(!org.isActive)return res.status(403).json({error:'Organization account is inactive'});res.json({token:sign(org),organization:{id:org.id,name:org.name,email:org.email}});}));
// app.get('/api/auth/me',auth,(req,res)=>res.json({id:req.org.id,name:req.org.name,email:req.org.email,phone:req.org.phone,description:req.org.description}));
// app.post('/api/uploads',auth,upload.single('file'),(req,res)=>{if(!req.file)return res.status(400).json({error:'A PNG, JPEG or WEBP image is required'});res.status(201).json({url:`/uploads/${req.file.filename}`});});
// app.get('/api/dashboard',auth,asyncHandler(async(req,res)=>{const [events,registrations]=await Promise.all([prisma.event.findMany({where:{organizationId:req.org.id},include:{_count:{select:{registrations:true}}},orderBy:{createdAt:'desc'}}),prisma.registration.findMany({where:{event:{organizationId:req.org.id}},include:{event:true,ticketCategory:true},orderBy:{createdAt:'desc'},take:8})]);res.json({totalEvents:events.length,activeEvents:events.filter(e=>e.status==='PUBLISHED').length,totalRegistrations:events.reduce((n,e)=>n+e._count.registrations,0),events,recentRegistrations:registrations});}));
// app.get('/api/events',auth,asyncHandler(async(req,res)=>{const events=await prisma.event.findMany({where:{organizationId:req.org.id},include:{tickets:true,_count:{select:{registrations:true}}},orderBy:{createdAt:'desc'}});res.json(events);}));
// app.post('/api/events',auth,asyncHandler(async(req,res)=>{const data=eventInput.parse(req.body);const event=await prisma.event.create({data:{...data,organizationId:req.org.id,tickets:{create:data.tickets.map(t=>({name:t.name,quantity:t.quantity}))}} ,include:{tickets:true}});res.status(201).json(event);}));
// //app.get('/api/events/:id',auth,asyncHandler(async(req,res)=>{const event=await prisma.event.findFirst({where:{id:req.params.id,organizationId:req.org.id},include:{tickets:true}});if(!event)return res.status(404).json({error:'Event not found'});res.json(event);}));
// app.get(
//   '/api/events/:id',
//   auth,
//   asyncHandler(async (req, res) => {
//     const event = await prisma.event.findFirst({
//       where: {
//         id: req.params.id,
//         organizationId: req.org.id,
//       },
//       include: {
//         tickets: {
//           include: {
//             _count: {
//               select: {
//                 registrations: true,
//               },
//             },
//           },
//         },
//         _count: {
//           select: {
//             registrations: true,
//           },
//         },
//       },
//     });

//     if (!event) {
//       return res.status(404).json({
//         error: 'Event not found',
//       });
//     }

//     const tickets = event.tickets.map((ticket) => {
//       const registered = ticket._count.registrations;

//       return {
//         ...ticket,
//         registered,
//         remaining: Math.max(0, ticket.quantity - registered),
//       };
//     });

//     const registrationCount = event._count.registrations;

//     res.json({
//       ...event,
//       tickets,
//       registrationCount,
//       availableCapacity: Math.max(
//         0,
//         event.capacity - registrationCount
//       ),
//     });
//   })
// );
// // Get the registration form configuration for an event
// app.get(
//   '/api/events/:id/registration-form',
//   auth,
//   asyncHandler(async (req, res) => {
//     const event = await prisma.event.findFirst({
//       where: {
//         id: req.params.id,
//         organizationId: req.org.id,
//       },
//       select: {
//         id: true,
//         name: true,
//         formConfig: true,
//       },
//     });

//     if (!event) {
//       return res.status(404).json({
//         error: 'Event not found',
//       });
//     }

//     res.json({
//       eventId: event.id,
//       eventName: event.name,
//       formConfig: event.formConfig || [],
//     });
//   })
// );


// // Save the registration form configuration
// app.put(
//   '/api/events/:id/registration-form',
//   auth,
//   asyncHandler(async (req, res) => {
//     const fields = registrationFormSchema.parse(req.body.formConfig);

//     const event = await prisma.event.findFirst({
//       where: {
//         id: req.params.id,
//         organizationId: req.org.id,
//       },
//       select: {
//         id: true,
//       },
//     });

//     if (!event) {
//       return res.status(404).json({
//         error: 'Event not found',
//       });
//     }

//     const updated = await prisma.event.update({
//       where: {
//         id: event.id,
//       },
//       data: {
//         formConfig: fields,
//       },
//       select: {
//         id: true,
//         name: true,
//         formConfig: true,
//       },
//     });

//     res.json({
//       message: 'Registration form saved successfully.',
//       eventId: updated.id,
//       eventName: updated.name,
//       formConfig: updated.formConfig,
//     });
//   })
// );

// app.patch('/api/events/:id',auth,asyncHandler(async(req,res)=>{const existing=await prisma.event.findFirst({where:{id:req.params.id,organizationId:req.org.id}});if(!existing)return res.status(404).json({error:'Event not found'});const data=eventInput.partial().parse(req.body);const {tickets,...fields}=data;const updated=await prisma.event.update({where:{id:existing.id},data:{...fields,...(tickets?{tickets:{deleteMany:{},create:tickets.map(t=>({name:t.name,quantity:t.quantity}))}}:{})},include:{tickets:true}});res.json(updated);}));
// app.delete('/api/events/:id',auth,asyncHandler(async(req,res)=>{const result=await prisma.event.deleteMany({where:{id:req.params.id,organizationId:req.org.id}});if(!result.count)return res.status(404).json({error:'Event not found'});res.status(204).end();}));
// app.patch('/api/events/:id/publish',auth,asyncHandler(async(req,res)=>{const status=z.enum(['DRAFT','PUBLISHED','CANCELLED']).parse(req.body.status);const result=await prisma.event.updateMany({where:{id:req.params.id,organizationId:req.org.id},data:{status}});if(!result.count)return res.status(404).json({error:'Event not found'});res.json({status});}));
// app.patch(
//   '/api/events/:id/registration-status',
//   auth,
//   asyncHandler(async (req, res) => {
//     const data = z.object({
//       registrationOpen: z.boolean(),
//     }).parse(req.body);

//     const result = await prisma.event.updateMany({
//       where: {
//         id: req.params.id,
//         organizationId: req.org.id,
//       },
//       data: {
//         registrationOpen: data.registrationOpen,
//       },
//     });

//     if (!result.count) {
//       return res.status(404).json({
//         error: 'Event not found',
//       });
//     }

//     res.json({
//       message: data.registrationOpen
//         ? 'Registrations reopened successfully.'
//         : 'Registrations closed successfully.',
//       registrationOpen: data.registrationOpen,
//     });
//   })
// );
// app.get('/api/public/events/:slug',asyncHandler(async(req,res)=>{const event=await prisma.event.findFirst({where:{slug:req.params.slug,status:'PUBLISHED'},include:{tickets:true,organization:{select:{name:true,logoUrl:true}}}});if(!event)return res.status(404).json({error:'Event not found'});const used=await prisma.registration.groupBy({by:['ticketCategoryId'],where:{eventId:event.id},_count:{_all:true}});const counts=Object.fromEntries(used.map(x=>[x.ticketCategoryId,x._count._all]));res.json({...event,tickets:event.tickets.map(t=>({...t,remaining:Math.max(0,t.quantity-(counts[t.id]||0))})),remainingCapacity:Math.max(0,event.capacity-(await prisma.registration.count({where:{eventId:event.id}})))});}));
// app.post('/api/public/events/:slug/register',asyncHandler(async(req,res)=>{const event=await prisma.event.findFirst({where:{slug:req.params.slug,status:'PUBLISHED',registrationOpen:true},include:{tickets:true}});if(!event)return res.status(404).json({error:'Registration is not available'});const now=new Date();if(event.registrationStart&&now<event.registrationStart||event.registrationEnd&&now>event.registrationEnd)return res.status(400).json({error:'Registration window is closed'});const input=z.object({ticketCategoryId:z.string(),participantName:z.string().min(2),email:z.string().email(),phone:z.string().optional(),answers:z.record(z.string(),z.any()).default({})}).parse(req.body);const ticket=event.tickets.find(t=>t.id===input.ticketCategoryId);if(!ticket)return res.status(400).json({error:'Invalid ticket category'});const [total,ticketCount]=await Promise.all([prisma.registration.count({where:{eventId:event.id}}),prisma.registration.count({where:{ticketCategoryId:ticket.id}})]);if(total>=event.capacity||ticketCount>=ticket.quantity)return res.status(409).json({error:'Sorry, this ticket category is sold out'});const registration=await prisma.registration.create({data:{registrationCode:`EH-${randomBytes(4).toString('hex').toUpperCase()}`,eventId:event.id,ticketCategoryId:ticket.id,participantName:input.participantName,email:input.email,phone:input.phone,answers:input.answers}});if(process.env.SMTP_HOST&&process.env.SMTP_USER){try{const mailer=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:Number(process.env.SMTP_PORT)===465,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});await mailer.sendMail({from:process.env.SMTP_FROM,to:input.email,subject:`Registration confirmed: ${event.name}`,text:`Hi ${input.participantName}, your registration for ${event.name} is confirmed. Registration ID: ${registration.registrationCode}.Thank you for registering with EventHub!`});}catch(mailError){console.error('Confirmation email failed:',mailError.message);}}res.status(201).json({registrationCode:registration.registrationCode,participantName:registration.participantName,eventName:event.name});}));
// app.get('/api/events/:id/participants',auth,asyncHandler(async(req,res)=>{const event=await prisma.event.findFirst({where:{id:req.params.id,organizationId:req.org.id}});if(!event)return res.status(404).json({error:'Event not found'});const q=String(req.query.search||'');const rows=await prisma.registration.findMany({where:{eventId:event.id,OR:q?[{participantName:{contains:q,mode:'insensitive'}},{email:{contains:q,mode:'insensitive'}},{phone:{contains:q}}]:undefined},include:{ticketCategory:true},orderBy:{createdAt:'desc'}});res.json(rows);}));
// app.get('/api/participants',auth,asyncHandler(async(req,res)=>{const rows=await prisma.registration.findMany({where:{event:{organizationId:req.org.id}},include:{event:true,ticketCategory:true},orderBy:{createdAt:'desc'}});res.json(rows);}));
// app.get('/api/participants/export.csv',auth,asyncHandler(async(req,res)=>{const rows=await prisma.registration.findMany({where:{event:{organizationId:req.org.id}},include:{event:true,ticketCategory:true},orderBy:{createdAt:'desc'}});const cell=v=>'"'+String(v??'').replaceAll('"','""')+'"';const csv=[['Registration ID','Name','Email','Phone','Event','Ticket','Registered At'],...rows.map(r=>[r.registrationCode,r.participantName,r.email,r.phone,r.event.name,r.ticketCategory.name,r.createdAt.toISOString()])].map(row=>row.map(cell).join(',')).join('\r\n');res.setHeader('Content-Type','text/csv');res.setHeader('Content-Disposition','attachment; filename="eventhub-participants.csv"');res.send(csv);}));
// app.use('/api',(_,res)=>res.status(404).json({error:'API route not found'}));
// app.use((err,req,res,next)=>{console.error(err);if(err instanceof z.ZodError)return res.status(400).json({error:'Validation failed',details:err.issues.map(i=>({field:i.path.join('.'),message:i.message}))});res.status(500).json({error:'Something went wrong. Please try again.'});});
// const dist=path.resolve(__dirname,'../dist');app.use(express.static(dist));app.get('/{*splat}',(req,res)=>res.sendFile(path.join(dist,'index.html')));
// app.listen(PORT,()=>console.log(`EventHub API running on http://localhost:${PORT}`));

//After Ticket Category APIs Modifications
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import nodemailer from 'nodemailer';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) console.warn('JWT_SECRET is missing. Set it in .env before production use.');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.resolve('uploads')));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
const upload = multer({ dest: 'uploads/', limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (_, f, cb) => cb(null, /image\/(png|jpeg|webp)/.test(f.mimetype)) });
const asyncHandler = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
const sign = org => jwt.sign({ sub: org.id, email: org.email }, JWT_SECRET, { expiresIn: '7d' });
//const auth = asyncHandler(async (req,res,next) => { const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,''); if(!token) return res.status(401).json({error:'Authentication required'}); try { const payload=jwt.verify(token,JWT_SECRET); const org=await prisma.organization.findUnique({where:{id:payload.sub}}); if(!org||!org.isActive) return res.status(401).json({error:'Account unavailable'}); req.org=org; next(); } catch { return res.status(401).json({error:'Invalid or expired session'}); } });

const auth = asyncHandler(async (req, res, next) => {
  const token = (req.headers.authorization || "").replace(
    /^Bearer\s+/i,
    ""
  );

  if (!token) {
    return res.status(401).json({
      error: "Authentication required",
    });
  }

  let payload;

  // Step 1: Verify JWT separately
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch (error) {
    console.error("JWT verification failed:", error.message);

    return res.status(401).json({
      error: "Invalid or expired session",
    });
  }

  // Step 2: Check organization in database
  // Database errors will now reach the global error handler
  const org = await prisma.organization.findUnique({
    where: {
      id: payload.sub,
    },
  });

  if (!org || !org.isActive) {
    return res.status(401).json({
      error: "Account unavailable",
    });
  }

  req.org = org;
  next();
});

const eventInput = z.object({ name:z.string().trim().min(3).max(120), slug:z.string().trim().min(3).max(140).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), description:z.string().min(10).max(10000), category:z.string().min(2), eventDate:z.coerce.date(), startTime:z.string().optional(), endTime:z.string().optional(), venue:z.string().optional(), mode:z.enum(['ONLINE','OFFLINE']).default('OFFLINE'), capacity:z.number().int().positive().max(100000), contactEmail:z.string().email().optional(), organizerName: z.string().optional(), pageConfig:z.any().optional(), formConfig:z.array(z.any()).optional(), tickets:z.array(z.object({name:z.string().min(1),quantity:z.number().int().positive()})).min(1) });

/* ==========================================
   TICKET CATEGORY VALIDATION SCHEMAS (NEW)
   Used by the dedicated ticket category APIs
   further below.
========================================== */

// Validates the body of POST /api/events/:id/ticket-categories
const ticketCategoryCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).optional().default(""),
  quantity: z.number().int().positive().max(100000),
});

// Validates the body of PUT /api/ticket-categories/:id
// Every field is optional, but at least one must be supplied.
const ticketCategoryUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).optional(),
  quantity: z.number().int().positive().max(100000).optional(),
  isActive: z.boolean().optional(),
}).refine(
  data => Object.keys(data).length > 0,
  { message: "At least one field must be provided." }
);

const registrationFieldSchema = z.object({
  id: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(100),
  type: z.enum([
    "TEXT",
    "TEXTAREA",
    "EMAIL",
    "PHONE",
    "NUMBER",
    "DROPDOWN",
    "RADIO",
    "CHECKBOX",
    "DATE",
  ]),
  required: z.boolean().default(false),
  placeholder: z.string().max(150).optional().default(""),
  options: z.array(z.string().trim().min(1).max(100))
    .max(30)
    .optional()
    .default([]),
});

const registrationFormSchema = z
  .array(registrationFieldSchema)
  .max(30)
  .superRefine((fields, ctx) => {
    const ids = new Set();

    fields.forEach((field, index) => {
      if (ids.has(field.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, "id"],
          message: "Field IDs must be unique.",
        });
      }

      ids.add(field.id);

      if (
        ["DROPDOWN", "RADIO", "CHECKBOX"].includes(field.type) &&
        field.options.length === 0
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, "options"],
          message: "At least one option is required for this field type.",
        });
      }
    });
  });


  
/* ==========================================
   HEALTH + AUTH + UPLOADS + DASHBOARD
========================================== */
app.get('/api/health', (_,res)=>res.json({status:'ok',service:'EventHub API'}));
app.post('/api/auth/register', asyncHandler(async(req,res)=>{const schema=z.object({name:z.string().min(2),email:z.string().email(),phone:z.string().optional(),password:z.string().min(8),description:z.string().optional()});const data=schema.parse(req.body);const exists=await prisma.organization.findUnique({where:{email:data.email.toLowerCase()}});if(exists)return res.status(409).json({error:'An account with this email already exists'});const org=await prisma.organization.create({data:{name:data.name,email:data.email.toLowerCase(),phone:data.phone,description:data.description,passwordHash:await bcrypt.hash(data.password,12)}});res.status(201).json({token:sign(org),organization:{id:org.id,name:org.name,email:org.email}});}));
app.post('/api/auth/login', asyncHandler(async(req,res)=>{const data=z.object({email:z.string().email(),password:z.string().min(1)}).parse(req.body);const org=await prisma.organization.findUnique({where:{email:data.email.toLowerCase()}});if(!org||!await bcrypt.compare(data.password,org.passwordHash))return res.status(401).json({error:'Invalid email or password'});if(!org.isActive)return res.status(403).json({error:'Organization account is inactive'});res.json({token:sign(org),organization:{id:org.id,name:org.name,email:org.email}});}));
app.get('/api/auth/me',auth,(req,res)=>res.json({id:req.org.id,name:req.org.name,email:req.org.email,phone:req.org.phone,description:req.org.description}));
app.post('/api/uploads',auth,upload.single('file'),(req,res)=>{if(!req.file)return res.status(400).json({error:'A PNG, JPEG or WEBP image is required'});res.status(201).json({url:`/uploads/${req.file.filename}`});});
app.get('/api/dashboard',auth,asyncHandler(async(req,res)=>{const [events,registrations]=await Promise.all([prisma.event.findMany({where:{organizationId:req.org.id},include:{_count:{select:{registrations:true}}},orderBy:{createdAt:'desc'}}),prisma.registration.findMany({where:{event:{organizationId:req.org.id}},include:{event:true,ticketCategory:true},orderBy:{createdAt:'desc'},take:8})]);res.json({totalEvents:events.length,activeEvents:events.filter(e=>e.status==='PUBLISHED').length,totalRegistrations:events.reduce((n,e)=>n+e._count.registrations,0),events,recentRegistrations:registrations});}));

/* ==========================================
   EVENT MANAGEMENT
========================================== */
app.get('/api/events',auth,asyncHandler(async(req,res)=>{const events=await prisma.event.findMany({where:{organizationId:req.org.id},include:{tickets:true,_count:{select:{registrations:true}}},orderBy:{createdAt:'desc'}});res.json(events);}));
app.post('/api/events',auth,asyncHandler(async(req,res)=>{const data=eventInput.parse(req.body);const event=await prisma.event.create({data:{...data,organizationId:req.org.id,tickets:{create:data.tickets.map(t=>({name:t.name,quantity:t.quantity}))}} ,include:{tickets:true}});res.status(201).json(event);}));
//app.get('/api/events/:id',auth,asyncHandler(async(req,res)=>{const event=await prisma.event.findFirst({where:{id:req.params.id,organizationId:req.org.id},include:{tickets:true}});if(!event)return res.status(404).json({error:'Event not found'});res.json(event);}));
app.get(
  '/api/events/:id',
  auth,
  asyncHandler(async (req, res) => {
    const event = await prisma.event.findFirst({
      where: {
        id: req.params.id,
        organizationId: req.org.id,
      },
      include: {
        tickets: {
          include: {
            _count: {
              select: {
                registrations: true,
              },
            },
          },
        },
        _count: {
          select: {
            registrations: true,
          },
        },
      },
    });

    if (!event) {
      return res.status(404).json({
        error: 'Event not found',
      });
    }

    const tickets = event.tickets.map((ticket) => {
      const registered = ticket._count.registrations;

      return {
        ...ticket,
        registered,
        remaining: Math.max(0, ticket.quantity - registered),
      };
    });

    const registrationCount = event._count.registrations;

    res.json({
      ...event,
      tickets,
      registrationCount,
      availableCapacity: Math.max(
        0,
        event.capacity - registrationCount
      ),
    });
  })
);
// Get the registration form configuration for an event
app.get(
  '/api/events/:id/registration-form',
  auth,
  asyncHandler(async (req, res) => {
    const event = await prisma.event.findFirst({
      where: {
        id: req.params.id,
        organizationId: req.org.id,
      },
      select: {
        id: true,
        name: true,
        formConfig: true,
      },
    });

    if (!event) {
      return res.status(404).json({
        error: 'Event not found',
      });
    }

    res.json({
      eventId: event.id,
      eventName: event.name,
      formConfig: event.formConfig || [],
    });
  })
);


// Save the registration form configuration
app.put(
  '/api/events/:id/registration-form',
  auth,
  asyncHandler(async (req, res) => {
    const fields = registrationFormSchema.parse(req.body.formConfig);

    const event = await prisma.event.findFirst({
      where: {
        id: req.params.id,
        organizationId: req.org.id,
      },
      select: {
        id: true,
      },
    });

    if (!event) {
      return res.status(404).json({
        error: 'Event not found',
      });
    }

    const updated = await prisma.event.update({
      where: {
        id: event.id,
      },
      data: {
        formConfig: fields,
      },
      select: {
        id: true,
        name: true,
        formConfig: true,
      },
    });

    res.json({
      message: 'Registration form saved successfully.',
      eventId: updated.id,
      eventName: updated.name,
      formConfig: updated.formConfig,
    });
  })
);

/* ------------------------------------------
   UPDATED: PATCH /api/events/:id

   Previously this endpoint ran
   `tickets: { deleteMany: {}, create: [...] }`,
   which deleted and re-created every ticket
   category on each event edit and could break
   the link between registrations and their
   ticket category.

   Ticket categories are now managed ONLY through
   the dedicated /api/ticket-categories APIs, so
   `tickets` is stripped from the validation schema
   here. If a client still sends `tickets`, it is
   ignored and existing categories are left intact.
------------------------------------------ */
// (old one-line version kept for reference)
//app.patch('/api/events/:id',auth,asyncHandler(async(req,res)=>{const existing=await prisma.event.findFirst({where:{id:req.params.id,organizationId:req.org.id}});if(!existing)return res.status(404).json({error:'Event not found'});const data=eventInput.partial().parse(req.body);const {tickets,...fields}=data;const updated=await prisma.event.update({where:{id:existing.id},data:{...fields,...(tickets?{tickets:{deleteMany:{},create:tickets.map(t=>({name:t.name,quantity:t.quantity}))}}:{})},include:{tickets:true}});res.json(updated);}));
app.patch(
  '/api/events/:id',
  auth,
  asyncHandler(async (req, res) => {
    // Make sure the event exists and belongs to the logged-in organization
    const existing = await prisma.event.findFirst({
      where: {
        id: req.params.id,
        organizationId: req.org.id,
      },
    });

    if (!existing) {
      return res.status(404).json({
        error: 'Event not found',
      });
    }

    // Ticket categories are managed through dedicated APIs.
    const data = eventInput
      .omit({ tickets: true })
      .partial()
      .parse(req.body);

    const updated = await prisma.event.update({
      where: { id: existing.id },
      data,
      include: {
        tickets: true,
      },
    });

    res.json(updated);
  })
);
app.delete('/api/events/:id',auth,asyncHandler(async(req,res)=>{const result=await prisma.event.deleteMany({where:{id:req.params.id,organizationId:req.org.id}});if(!result.count)return res.status(404).json({error:'Event not found'});res.status(204).end();}));
app.patch('/api/events/:id/publish',auth,asyncHandler(async(req,res)=>{const status=z.enum(['DRAFT','PUBLISHED','CANCELLED']).parse(req.body.status);const result=await prisma.event.updateMany({where:{id:req.params.id,organizationId:req.org.id},data:{status}});if(!result.count)return res.status(404).json({error:'Event not found'});res.json({status});}));
app.patch(
  '/api/events/:id/registration-status',
  auth,
  asyncHandler(async (req, res) => {
    const data = z.object({
      registrationOpen: z.boolean(),
    }).parse(req.body);

    const result = await prisma.event.updateMany({
      where: {
        id: req.params.id,
        organizationId: req.org.id,
      },
      data: {
        registrationOpen: data.registrationOpen,
      },
    });

    if (!result.count) {
      return res.status(404).json({
        error: 'Event not found',
      });
    }

    res.json({
      message: data.registrationOpen
        ? 'Registrations reopened successfully.'
        : 'Registrations closed successfully.',
      registrationOpen: data.registrationOpen,
    });
  })
);

/* ==========================================
   PUBLIC EVENT PAGE + REGISTRATION
========================================== */

/* UPDATED: only ACTIVE ticket categories are returned to visitors.
   Change: `tickets:true`  ->  `tickets:{where:{isActive:true}}`
   Everything else in this endpoint is unchanged. */
app.get('/api/public/events/:slug',asyncHandler(async(req,res)=>{const event=await prisma.event.findFirst({where:{slug:req.params.slug,status:'PUBLISHED'},include:{tickets:{where:{isActive:true}},organization:{select:{name:true,logoUrl:true}}}});if(!event)return res.status(404).json({error:'Event not found'});const used=await prisma.registration.groupBy({by:['ticketCategoryId'],where:{eventId:event.id},_count:{_all:true}});const counts=Object.fromEntries(used.map(x=>[x.ticketCategoryId,x._count._all]));res.json({...event,tickets:event.tickets.map(t=>({...t,remaining:Math.max(0,t.quantity-(counts[t.id]||0))})),remainingCapacity:Math.max(0,event.capacity-(await prisma.registration.count({where:{eventId:event.id}})))});}));

/* UPDATED: inactive ticket categories can no longer receive registrations.
   Change: `include:{tickets:true}`  ->  `include:{tickets:{where:{isActive:true}}}`
   An inactive category is not found in `event.tickets`, so the existing
   "Invalid ticket category" check rejects it. Everything else is unchanged. */
app.post('/api/public/events/:slug/register',asyncHandler(async(req,res)=>{const event=await prisma.event.findFirst({where:{slug:req.params.slug,status:'PUBLISHED',registrationOpen:true},include:{tickets:{where:{isActive:true}}}});if(!event)return res.status(404).json({error:'Registration is not available'});const now=new Date();if(event.registrationStart&&now<event.registrationStart||event.registrationEnd&&now>event.registrationEnd)return res.status(400).json({error:'Registration window is closed'});const input=z.object({ticketCategoryId:z.string(),participantName:z.string().min(2),email:z.string().email(),phone:z.string().optional(),answers:z.record(z.string(),z.any()).default({})}).parse(req.body);const ticket=event.tickets.find(t=>t.id===input.ticketCategoryId);if(!ticket)return res.status(400).json({error:'Invalid ticket category'});const [total,ticketCount]=await Promise.all([prisma.registration.count({where:{eventId:event.id}}),prisma.registration.count({where:{ticketCategoryId:ticket.id}})]);if(total>=event.capacity||ticketCount>=ticket.quantity)return res.status(409).json({error:'Sorry, this ticket category is sold out'});const registration=await prisma.registration.create({data:{registrationCode:`EH-${randomBytes(4).toString('hex').toUpperCase()}`,eventId:event.id,ticketCategoryId:ticket.id,participantName:input.participantName,email:input.email,phone:input.phone,answers:input.answers}});if(process.env.SMTP_HOST&&process.env.SMTP_USER){try{const mailer=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:Number(process.env.SMTP_PORT)===465,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});await mailer.sendMail({from:process.env.SMTP_FROM,to:input.email,subject:`Registration confirmed: ${event.name}`,text:`Hi ${input.participantName}, your registration for ${event.name} is confirmed. Registration ID: ${registration.registrationCode}.Thank you for registering with EventHub!`});}catch(mailError){console.error('Confirmation email failed:',mailError.message);}}res.status(201).json({registrationCode:registration.registrationCode,participantName:registration.participantName,eventName:event.name});}));

/* ==========================================
   TICKET CATEGORY MANAGEMENT APIs (NEW)
   All four routes are protected by `auth` and
   scoped to the logged-in organization, so one
   organization can never see or change another
   organization's categories (returns 404).
========================================== */

// 1. GET: List ticket categories for an event
//    Returns every category (active and inactive) with live
//    `registered` and `remaining` counts for the management UI.
app.get(
  '/api/events/:id/ticket-categories',
  auth,
  asyncHandler(async (req, res) => {
    // Confirm the event exists and belongs to this organization
    const event = await prisma.event.findFirst({
      where: {
        id: req.params.id,
        organizationId: req.org.id,
      },
      select: {
        id: true,
        capacity: true,
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const categories = await prisma.ticketCategory.findMany({
      where: { eventId: event.id },
      include: {
        _count: {
          select: { registrations: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    res.json(
      categories.map(category => ({
        ...category,
        registered: category._count.registrations,
        remaining: Math.max(
          0,
          category.quantity - category._count.registrations
        ),
      }))
    );
  })
);


// 2. POST: Create a ticket category
//    Rules: valid body, unique name within the event, and the total
//    quantity of ACTIVE categories must not exceed the event capacity.
app.post(
  '/api/events/:id/ticket-categories',
  auth,
  asyncHandler(async (req, res) => {
    // Validate the request body (ZodError is handled by the global error handler)
    const data = ticketCategoryCreateSchema.parse(req.body);

    const event = await prisma.event.findFirst({
      where: {
        id: req.params.id,
        organizationId: req.org.id,
      },
      include: {
        tickets: true,
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Reject duplicate category names within the same event (case-insensitive)
    const duplicate = event.tickets.find(
      ticket => ticket.name.trim().toLowerCase() === data.name.toLowerCase()
    );

    if (duplicate) {
      return res.status(409).json({
        error: 'A ticket category with this name already exists for this event.',
      });
    }

    // Total quantity of the currently active categories
    const existingTotal = event.tickets
      .filter(ticket => ticket.isActive)
      .reduce((total, ticket) => total + ticket.quantity, 0);

    // The new category must fit inside the event capacity
    if (existingTotal + data.quantity > event.capacity) {
      return res.status(400).json({
        error: `Category quantities cannot exceed event capacity of ${event.capacity}. Available category capacity: ${Math.max(0, event.capacity - existingTotal)}.`,
      });
    }

    const category = await prisma.ticketCategory.create({
      data: {
        ...data,
        eventId: event.id,
      },
    });

    res.status(201).json({
      message: 'Ticket category created successfully.',
      category,
    });
  })
);


// 3. PUT: Update a ticket category
//    Supports renaming, changing description/quantity and
//    activating / deactivating the category.
app.put(
  '/api/ticket-categories/:id',
  auth,
  asyncHandler(async (req, res) => {
    const data = ticketCategoryUpdateSchema.parse(req.body);

    // Load the category only if its event belongs to this organization
    const category = await prisma.ticketCategory.findFirst({
      where: {
        id: req.params.id,
        event: {
          organizationId: req.org.id,
        },
      },
      include: {
        _count: {
          select: { registrations: true },
        },
        event: {
          select: {
            capacity: true,
          },
        },
      },
    });

    if (!category) {
      return res.status(404).json({
        error: 'Ticket category not found',
      });
    }

    // Quantity can never drop below the registrations already made
    if (
      data.quantity !== undefined &&
      data.quantity < category._count.registrations
    ) {
      return res.status(400).json({
        error: `Quantity cannot be less than existing registrations (${category._count.registrations}).`,
      });
    }

    // Reject renaming to a name another category of this event already uses
    if (data.name !== undefined) {
      const duplicate = await prisma.ticketCategory.findFirst({
        where: {
          eventId: category.eventId,
          id: { not: category.id },
          name: { equals: data.name, mode: 'insensitive' },
        },
        select: { id: true },
      });

      if (duplicate) {
        return res.status(409).json({
          error: 'A ticket category with this name already exists for this event.',
        });
      }
    }

    // Capacity check: runs when the quantity changes OR the category is
    // being (re)activated/deactivated, so re-activating an old category
    // cannot push the event over its capacity.
    if (
      data.quantity !== undefined ||
      data.isActive !== undefined
    ) {
      const otherCategories = await prisma.ticketCategory.findMany({
        where: {
          eventId: category.eventId,
          id: { not: category.id },
          isActive: true,
        },
        select: { quantity: true },
      });

      const otherTotal = otherCategories.reduce(
        (total, item) => total + item.quantity,
        0
      );

      // Will this category count towards the total after the update?
      const willBeActive = data.isActive ?? category.isActive;

      const newTotal =
        otherTotal +
        (willBeActive
          ? data.quantity ?? category.quantity
          : 0);

      if (newTotal > category.event.capacity) {
        return res.status(400).json({
          error: 'Total active ticket category quantities cannot exceed event capacity.',
        });
      }
    }

    const updated = await prisma.ticketCategory.update({
      where: { id: category.id },
      data,
    });

    res.json({
      message: 'Ticket category updated successfully.',
      category: updated,
    });
  })
);


// 4. DELETE: Delete a ticket category
//    Categories that already have registrations cannot be deleted
//    (409); deactivate them instead to keep registration history.
app.delete(
  '/api/ticket-categories/:id',
  auth,
  asyncHandler(async (req, res) => {
    const category = await prisma.ticketCategory.findFirst({
      where: {
        id: req.params.id,
        event: {
          organizationId: req.org.id,
        },
      },
      include: {
        _count: {
          select: { registrations: true },
        },
      },
    });

    if (!category) {
      return res.status(404).json({
        error: 'Ticket category not found',
      });
    }

    if (category._count.registrations > 0) {
      return res.status(409).json({
        error: 'Cannot delete a category that has registrations. Deactivate it instead.',
      });
    }

    await prisma.ticketCategory.delete({
      where: { id: category.id },
    });

    res.json({
      message: 'Ticket category deleted successfully.',
    });
  })
);

/* ==========================================
   PARTICIPANTS
========================================== */
app.get('/api/events/:id/participants',auth,asyncHandler(async(req,res)=>{const event=await prisma.event.findFirst({where:{id:req.params.id,organizationId:req.org.id}});if(!event)return res.status(404).json({error:'Event not found'});const q=String(req.query.search||'');const rows=await prisma.registration.findMany({where:{eventId:event.id,OR:q?[{participantName:{contains:q,mode:'insensitive'}},{email:{contains:q,mode:'insensitive'}},{phone:{contains:q}}]:undefined},include:{ticketCategory:true},orderBy:{createdAt:'desc'}});res.json(rows);}));
app.get('/api/participants',auth,asyncHandler(async(req,res)=>{const rows=await prisma.registration.findMany({where:{event:{organizationId:req.org.id}},include:{event:true,ticketCategory:true},orderBy:{createdAt:'desc'}});res.json(rows);}));
app.get('/api/participants/export.csv',auth,asyncHandler(async(req,res)=>{const rows=await prisma.registration.findMany({where:{event:{organizationId:req.org.id}},include:{event:true,ticketCategory:true},orderBy:{createdAt:'desc'}});const cell=v=>'"'+String(v??'').replaceAll('"','""')+'"';const csv=[['Registration ID','Name','Email','Phone','Event','Ticket','Registered At'],...rows.map(r=>[r.registrationCode,r.participantName,r.email,r.phone,r.event.name,r.ticketCategory.name,r.createdAt.toISOString()])].map(row=>row.map(cell).join(',')).join('\r\n');res.setHeader('Content-Type','text/csv');res.setHeader('Content-Disposition','attachment; filename="eventhub-participants.csv"');res.send(csv);}));

/* ==========================================
   FALLBACKS + ERROR HANDLING + SERVER START
   (New routes above MUST stay before the
   catch-all 404 handler below.)
========================================== */
app.use('/api',(_,res)=>res.status(404).json({error:'API route not found'}));
app.use((err,req,res,next)=>{console.error(err);if(err instanceof z.ZodError)return res.status(400).json({error:'Validation failed',details:err.issues.map(i=>({field:i.path.join('.'),message:i.message}))});res.status(500).json({error:'Something went wrong. Please try again.'});});
const dist=path.resolve(__dirname,'../dist');app.use(express.static(dist));app.get('/{*splat}',(req,res)=>res.sendFile(path.join(dist,'index.html')));
app.listen(PORT,()=>console.log(`EventHub API running on http://localhost:${PORT}`));