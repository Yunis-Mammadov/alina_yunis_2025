const {get,put}=require('@vercel/blob')
const {createHash}=require('node:crypto')
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 const secret=process.env.ALBUM_KEY_HASH?.trim()
 const key=req.headers.authorization?.match(/^Bearer ([a-f0-9]{48})$/)?.[1]
 if(!key||!secret||createHash('sha256').update(key).digest('hex')!==secret)return res.status(403).end()
 const {year,month}=req.query
 if(!/^20\d\d$/.test(year)||!/^([0-9]|10|11)$/.test(month))return res.status(400).end()
 const path='albums/'+Number(year)+'/'+Number(month)+'.json'
 try{
  if(req.method==='GET'){
   const result=await get(path,{access:'private',useCache:false,ifNoneMatch:req.headers['x-version']||undefined})
   if(!result)return res.json({empty:true})
   if(result.statusCode===304)return res.json({same:true})
   return res.json({version:result.blob.etag,page:await new Response(result.stream).json()})
  }
  if(req.method!=='POST')return res.status(405).end()
  const {page,version}=req.body||{}
  if(!page||typeof page.note!=='string'||!Array.isArray(page.photos)||![...page.photos,...(page.lastShot?[page.lastShot]:[])].every(v=>typeof v==='string'&&/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(v)))return res.status(400).end()
  const body=JSON.stringify(page)
  if(Buffer.byteLength(body)>4000000)return res.status(413).end()
  const result=await put(path,body,{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:!!version,ifMatch:version||undefined})
  return res.json({version:result.etag})
 }catch(error){
  const conflict=/precondition|already exists/i.test(error.name+' '+error.message)
  return res.status(conflict?409:503).end()
 }
}
