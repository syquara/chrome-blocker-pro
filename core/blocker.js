export function matchDomain(url,domain){
 try{
  const host=new URL(url).hostname;
  return host===domain||host.endsWith("."+domain);
 }catch{return false;}
}