/** Real screenshots and editorial photos from our existing concept demos. */
const shots = '/assets/demos/shots/';
const assets = '/assets/demos/';
export const serviceVisuals: Record<string, {src:string;alt:string;demo:string}> = {
 'website-development':{src:shots+'aurevia-desktop.webp',alt:'Aurevia website concept on desktop',demo:'aurevia'},
 'web-development':{src:shots+'aurevia-desktop.webp',alt:'Aurevia website concept on desktop',demo:'aurevia'},
 'mobile-app-development':{src:'/assets/work/orbit-900.webp',alt:'Mobile product design concept',demo:'ecommerce'},
 'meta-ads':{src:'/assets/work/aura-900.webp',alt:'Branded campaign creative concept',demo:'ecommerce'},
 'social-media-marketing':{src:assets+'restaurant/table.jpg',alt:'Restaurant lifestyle campaign photography',demo:'restaurants'},
 'google-ads':{src:assets+'real-estate/hero.jpg',alt:'Real estate campaign landing-page concept',demo:'real-estate'},
 'lead-generation':{src:shots+'real-estate-desktop.webp',alt:'Property enquiry website concept',demo:'real-estate'},
 'seo':{src:shots+'education-desktop.webp',alt:'Education website content structure',demo:'education'},
 'ecommerce-development':{src:shots+'ecommerce-desktop.webp',alt:'Interactive retail storefront concept',demo:'ecommerce'},
 'custom-software':{src:'/assets/work/dash-900.webp',alt:'Business software dashboard concept',demo:'medinova'},
 'ai-business-automation':{src:'/assets/work/dash-900.webp',alt:'Data and automation dashboard concept',demo:'medinova'},
 'automation':{src:'/assets/work/dash-900.webp',alt:'Automation dashboard concept',demo:'medinova'},
 'branding':{src:'/assets/work/aura-900.webp',alt:'Brand identity concept',demo:'ecommerce'},
};
export const industryVisuals: Record<string,{src:string;alt:string;demo:string}> = {
 'restaurants':{src:assets+'restaurant/hero.jpg',alt:'Contemporary restaurant interior',demo:'restaurants'},
 'education':{src:assets+'university/hero.jpg',alt:'University campus concept',demo:'aurevia'},
 'healthcare':{src:assets+'pharmacy/hero.jpg',alt:'Modern pharmacy products',demo:'medinova'},
 'real-estate':{src:assets+'real-estate/hero.jpg',alt:'Contemporary residential property',demo:'real-estate'},
 'retail':{src:assets+'ecommerce/store.jpg',alt:'Lifestyle retail store',demo:'ecommerce'},
 'hospitality':{src:'/assets/work/hotel-900.webp',alt:'Hotel experience concept',demo:'restaurants'},
 'ecommerce':{src:assets+'ecommerce/hero.jpg',alt:'Modern ecommerce product photography',demo:'ecommerce'},
};
