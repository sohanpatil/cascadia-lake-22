#import <Cocoa/Cocoa.h>
#import <unistd.h>

// AppKit launch screens. Standard NSButton actions preserve keyboard focus and VoiceOver.
static const unsigned pine27=0x10201f, sun27=0xffbe70, white27=0xfff8e8, pale27=0xb8cdc5;
static NSColor *ink27(unsigned n) {
 return [NSColor colorWithSRGBRed:(n>>16)/255. green:((n>>8)&255)/255. blue:(n&255)/255. alpha:1];
}
static NSFont *font27(CGFloat size, BOOL heavy){
 return [NSFont fontWithName:heavy?@"AvenirNext-DemiBold":@"AvenirNext-Medium" size:size]?:[NSFont systemFontOfSize:size];
}
static void word27(NSString *s,NSRect box,CGFloat pts,BOOL heavy,unsigned color,BOOL center) {
 NSMutableParagraphStyle *p=[NSMutableParagraphStyle new];p.alignment=center?NSTextAlignmentCenter:NSTextAlignmentLeft;
 p.lineBreakMode=NSLineBreakByTruncatingTail;
 NSDictionary *attrs=@{NSForegroundColorAttributeName:ink27(color),NSFontAttributeName:font27(pts,heavy),NSParagraphStyleAttributeName:p};
 CGFloat h=ceil([s sizeWithAttributes:attrs].height);
 [s drawInRect:NSMakeRect(box.origin.x,floor(NSMidY(box)-h*.5),box.size.width,h) withAttributes:attrs];
}
static void rect27(NSRect b,CGFloat r,unsigned color){
 [ink27(color) setFill];[[NSBezierPath bezierPathWithRoundedRect:b xRadius:r yRadius:r] fill];
}
static void stroke27(NSBezierPath *p,CGFloat w,unsigned color){
 [ink27(color) setStroke];p.lineWidth=w;p.lineCapStyle=NSLineCapStyleRound;p.lineJoinStyle=NSLineJoinStyleRound;[p stroke];
}
static void poly27(unsigned c,CGFloat w,const CGFloat *v,NSUInteger n){
 NSBezierPath *p=[NSBezierPath bezierPath];[p moveToPoint:NSMakePoint(v[0],v[1])];
 for(NSUInteger i=2;i<n;i+=2)[p lineToPoint:NSMakePoint(v[i],v[i+1])];
 if(w)stroke27(p,w,c);else{[p closePath];[ink27(c) setFill];[p fill];}
}
#define PATH27(C,W,...) poly27(C,W,(CGFloat[]){__VA_ARGS__},sizeof((CGFloat[]){__VA_ARGS__})/sizeof(CGFloat))
static void mark27(CGFloat x,CGFloat y){
 [NSGraphicsContext saveGraphicsState];NSAffineTransform *t=[NSAffineTransform transform];[t translateXBy:x yBy:y];[t concat];
 PATH27(sun27,2.3, 0,0,11,16,16,8,21,14,31,0);
 PATH27(sun27,2.3, 7,0,11,6,14,1,18,1);
 [ink27(sun27) setFill];[[NSBezierPath bezierPathWithOvalInRect:NSMakeRect(17,17,5,5)] fill];
 [NSGraphicsContext restoreGraphicsState];
}
static void symbol27(NSString *key,NSRect b,unsigned color){
 NSImage *im=[NSImage imageWithSystemSymbolName:key accessibilityDescription:nil];if(!im)return;
 NSSize size=im.size;CGFloat s=MIN(b.size.width/size.width,b.size.height/size.height);
 NSRect rect=NSMakeRect(NSMidX(b)-size.width*s/2,NSMidY(b)-size.height*s/2,size.width*s,size.height*s);
 NSImage *icon=[NSImage imageWithSize:rect.size flipped:NO drawingHandler:^BOOL(NSRect dest){
  [im drawInRect:dest];[ink27(color) setFill];NSRectFillUsingOperation(dest,NSCompositingOperationSourceIn);return YES;
 }];
 [icon drawInRect:rect];
}
// Draw the boots and jackets at the display's native pixel density.
static void gear27(NSInteger kind,BOOL blue,CGFloat x,CGFloat y){
 [NSGraphicsContext saveGraphicsState];NSAffineTransform *t=[NSAffineTransform transform];[t translateXBy:x-34 yBy:y];[t concat];
 unsigned dark=0x101d1c,light=0xf4e1bd;
 if(kind<3){
  unsigned leather=kind==0?0xb28252:kind==1?0x79b8b0:0xb27242;
  PATH27(dark,0,6,5,7,13,60,10,63,5,48,1,36,1,27,3,20,1,8,1);
  PATH27(kind==1?light:0x988777,0,6,7,6,11,59,10,63,6,51,4,31,5,23,6,8,5);
  if(kind<2){
   int h=kind==0?37:23;
   PATH27(leather,0,7,9,9,h,28,h-2,36,22,45,17,58,14,63,8,48,7,32,9,21,9);
   PATH27(0x344341,0,8,h-4,8,h+2,27,h+1,28,h-5,24,h-3,19,h-5);
   PATH27(0x435453,0,7,9,7,18,14,20,22,9);
   PATH27(0x314343,0,46,7,54,15,60,13,63,9,56,7);
   for(int j=0;j<(kind?2:4);j++)PATH27(light,1.7,34-j*3,15+j*4,41-j*3,19+j*4);
   if(kind==1)PATH27(white27,2,15,17,31,11,27,17);
   else PATH27(0x6d4228,1,10,22,19,23,27,13);
  }else{
   PATH27(leather,0,6,11,7,23,13,22,13,15,23,21,26,17,14,9);
   PATH27(0xc99758,0,18,10,24,25,31,24,27,10);
   PATH27(leather,0,39,9,43,19,50,19,47,9);
   rect27(NSMakeRect(23,16,7,5),1,light);rect27(NSMakeRect(25,17,3,3),0,dark);
  }
 }else{
  unsigned cloth=blue?0x5298ca:0xef7735,shade=blue?0x30668e:0xb34019;
  if(kind==4){cloth=blue?0x65939a:0xce9749;shade=blue?0x386068:0x8f5726;}
  if(kind==5){cloth=blue?0x90b5c9:0xe5ae7e;shade=blue?0x4f7d97:0xa35b37;}
  if(kind!=4){
   PATH27(cloth,0,22,34,24,41,30,45,38,45,44,41,46,34,40,30,29,30);
   PATH27(shade,0,25,35,30,41,38,41,43,35,35,30);
  }else rect27(NSMakeRect(24,33,20,9),3,shade);
  PATH27(cloth,0,8,6,14,29,24,36,34,32,44,36,54,29,60,6,52,4,45,23,46,2,22,2,23,23,16,4);
  PATH27(shade,0,10,6,14,8,22,29,24,4,22,3,23,21,16,4);
  PATH27(shade,0,45,23,46,2,42,2,42,18,46,30,54,7,60,6,52,4);
  PATH27(dark,1.2,34,3,34,33);
  PATH27(light,1,34,25,34,30);
  if(kind==4)for(int j=0;j<5;j++)PATH27(shade,.8,23,7+5*j,34,6+5*j,45,7+5*j);
  if(kind==5)PATH27(white27,1.6,15,27,34,22,53,27);
  PATH27(dark,1,26,9,30,15);PATH27(dark,1,38,15,42,9);
 }
 [NSGraphicsContext restoreGraphicsState];
}
#undef PATH27
@interface Choice27:NSButton
@property BOOL chosen,blue,primary,compact;
@property NSInteger gear;
@property(copy) NSString *glyph,*subtitle;
@end
@implementation Choice27
-(BOOL)isFlipped{return NO;}
-(void)drawRect:(NSRect)dirty{
 NSRect b=NSInsetRect(self.bounds,1,1);
 BOOL hit=self.isHighlighted,selected=self.chosen;
 unsigned fill=hit?0x48635b:self.primary?sun27:selected?0x32483f:0x203433;
 unsigned label=!self.enabled?0x708982:self.primary&&!hit?pine27:selected?sun27:white27;
 if(!self.compact||hit||selected)rect27(b,9,fill);
 if(selected)stroke27([NSBezierPath bezierPathWithRoundedRect:b xRadius:9 yRadius:9],1.4,sun27);
 if(self.gear>=0){
  gear27(self.gear,self.blue,NSMidX(b),NSMaxY(b)-49);
  word27(self.title,NSMakeRect(0,4,self.frame.size.width,21),13,YES,label,YES);
 }else if(self.subtitle){
  symbol27(self.glyph,NSMakeRect(17,NSMidY(b)-14,30,28),label);
  word27(self.title,NSMakeRect(62,NSMidY(b),b.size.width-99,24),17,YES,label,NO);
  word27(self.subtitle,NSMakeRect(62,NSMidY(b)-21,b.size.width-88,20),13,NO,pale27,NO);
  if(selected)symbol27(@"checkmark.circle.fill",NSMakeRect(NSMaxX(b)-37,NSMidY(b)-10,20,20),sun27);
 }else word27(self.title,b,self.compact?13:15,YES,label,YES);
 if(self.window.firstResponder==self && NSApp.isFullKeyboardAccessEnabled)
  stroke27([NSBezierPath bezierPathWithRoundedRect:NSInsetRect(b,3,3) xRadius:7 yRadius:7],1,white27);
}
@end
@interface Station27:NSPopUpButton
@end
@implementation Station27
-(void)drawRect:(NSRect)dirty{
 rect27(NSInsetRect(self.bounds,1,1),9,0x203433);
 word27(self.titleOfSelectedItem,NSMakeRect(13,0,self.bounds.size.width-54,self.bounds.size.height),14,YES,self.enabled?white27:pale27,NO);
 if(self.enabled)symbol27(@"chevron.down", NSMakeRect(self.bounds.size.width-29,11,14,14),sun27);
}
@end
static Choice27 *choice27(NSView *host,id target,NSInteger tag,NSRect r,NSString *title){
 Choice27 *b=[[Choice27 alloc] initWithFrame:r];b.tag=tag;b.title=title;b.gear=-1;b.bordered=NO;
 b.target=target;b.action=@selector(choose27:);b.focusRingType=NSFocusRingTypeNone;
 [host addSubview:b];return b;
}
static void bg27(NSImage *image,NSRect box,CGFloat pan){
 [ink27(pine27) setFill];NSRectFill(box);
 if(!image)return;
 NSSize sz=image.size;CGFloat scale=MAX(box.size.width/sz.width,box.size.height/sz.height);
 CGFloat w=box.size.width/scale,h=box.size.height/scale;
 [image drawInRect:box fromRect:NSMakeRect((sz.width-w)*pan,(sz.height-h)*.65,w,h) operation:NSCompositingOperationSourceOver fraction:1];
 NSColor *base=ink27(0x071616);
 NSGradient *wash=[[NSGradient alloc] initWithColorsAndLocations:[base colorWithAlphaComponent:.99],0.,[base colorWithAlphaComponent:.65],.26,[base colorWithAlphaComponent:.06],.60,[base colorWithAlphaComponent:.47],1.,nil];
 [wash drawInRect:box angle:90];
}
@interface Trail27:NSView
@property(strong) NSImage *image;
@property NSInteger origin,game,difficulty,page,hiker;
@property(copy) NSString *station,*mass,*advice;
@property BOOL warning,empty28;
@end
static const CGFloat profile27[]={
329.6,326.2,349.5,378.6,403.9,423.8,431.9,449.3,454.2,453.7,449.8,440.2,447.6,454.1,460.5,463.9,479.7,505.7,530.2,546.2,562.5,569.9,577.0,584.7,596.4,604.7,616.6,626.3,637.0,648.3,660.2,673.5,681.0,693.2,705.2,711.8,720.3,727.3,732.6,736.3,739.0,738.8,738.8,745.6,747.5,745.3,746.1,741.7,740.9,745.4,746.7,742.7,740.5,739.1,748.2,749.3,744.0,741.8,742.0,739.1,738.8,738.8,739.0,736.3,732.6,727.3,720.3,711.8,705.2,693.2,681.0,673.5,660.2,648.3,637.0,626.3,616.6,604.7,596.4,584.7,577.0,569.9,562.5,546.2,530.2,505.7,479.7,463.9,460.5,454.1,447.6,440.2,449.8,453.7,454.2,449.3,431.9,423.8,403.9,378.6,349.5,326.2,329.6
};
@implementation Trail27 {
 NSArray<NSArray<NSString *> *> *upcomingTrails;
}
-(instancetype)initWithFrame:(NSRect)frame {
 if((self=[super initWithFrame:frame])){
  upcomingTrails=@[@[@"Si You at the Top",@"Mount Si"],@[@"You've Got Mailbox",@"Mailbox Peak"],
                   @[@"Hoh No",@"Hoh Rainforest"],@[@"What the Helens",@"Mount St. Helens"],
                   @[@"The Disenchantments",@"the Enchantments"]];
  NSMutableString *text=[NSMutableString stringWithString:@"Trailward. Selected trail, Catch Twenty-Two, Lake 22. Coming next."];
  for(NSArray *row in upcomingTrails)
   [text appendFormat:@" %@, %@, unavailable.",row[0],row[1]];
  self.accessibilityElement=YES;
  self.accessibilityRole=NSAccessibilityStaticTextRole;
  self.accessibilityValue=text;
 }
 return self;
}
-(void)drawRect:(NSRect)dirty{
 bg27(self.image,self.bounds,.12);
 [[ink27(0x051412) colorWithAlphaComponent:.47] setFill];
 NSRectFillUsingOperation(self.bounds,NSCompositingOperationSourceOver);
 mark27(40,523);
 word27(@"Trailward",NSMakeRect(84,485,370,76),55,YES,white27,NO);
 word27(@"SELECTED TRAIL",NSMakeRect(40,441,400,24),12,YES,sun27,NO);
 word27(@"Catch Twenty-Two",NSMakeRect(39,397,285,44),27,YES,white27,NO);
 word27(@"Lake 22",NSMakeRect(332,397,120,44),18,YES,sun27,NO);
 word27(@"COMING NEXT",NSMakeRect(40,347,400,26),12,YES,sun27,NO);
 int y=308;
 for(NSArray *row in upcomingTrails){
  word27(row[0],NSMakeRect(40,y,224,32),16,YES,white27,NO);
  word27(row[1],NSMakeRect(276,y,182,32),15,NO,pale27,NO);
  y-=34;
 }
 word27([NSString stringWithFormat:@"From %@    ·    %.2f km",self.station,(10200-self.origin)/1000.],NSMakeRect(40,128,422,24),15,NO,white27,NO);
 for(int k=0;k<2;k++){
  NSBezierPath *line=[NSBezierPath bezierPath];
  for(int j=0;j<103;j++){
   NSPoint pt=NSMakePoint(41+407*j/102.,62+(profile27[j]-320)*.113);
   if(!j)[line moveToPoint:pt];else [line lineToPoint:pt];
  }
  if(!k){
   [line lineToPoint:NSMakePoint(448,55)];[line lineToPoint:NSMakePoint(41,55)];
   [[ink27(0x83ac97) colorWithAlphaComponent:.14] setFill];[line fill];
  }else{
   stroke27(line,1.7,pale27);
   [NSGraphicsContext saveGraphicsState];NSRectClip(NSMakeRect(40,48,1+407*self.origin/10200.,80));
   stroke27(line,2.1,sun27);[NSGraphicsContext restoreGraphicsState];
  }
 }
 int i=(int)(self.origin/100);double f=self.origin/100.-i;
 NSPoint pt=NSMakePoint(41+407*self.origin/10200.,62+(profile27[i]+(profile27[i+1]-profile27[i])*f-320)*.113);
 [ink27(pine27) setFill];[[NSBezierPath bezierPathWithOvalInRect:NSMakeRect(pt.x-6,pt.y-6,12,12)]fill];
 [ink27(sun27) setFill];[[NSBezierPath bezierPathWithOvalInRect:NSMakeRect(pt.x-4,pt.y-4,8,8)]fill];
 word27(@"330 m",NSMakeRect(40,23,80,25),12,YES,pale27,NO);
 word27(@"Lake    739 m",NSMakeRect(137,23,218,25),12,YES,pale27,YES);
 word27(@"10.2 km",NSMakeRect(400,23,80,25),12,YES,pale27,NO);
}
@end
@interface Sheet27:NSView
@property(weak) Trail27 *trail;
@end
@implementation Sheet27
-(void)drawRect:(NSRect)dirty{
 [ink27(pine27) setFill];NSRectFill(self.bounds);
 Trail27 *t=self.trail;
 if(t.page==0){
  word27(@"Trailhead",NSMakeRect(32,518,140,52),26,YES,white27,NO);
  word27(@"STARTING POINT",NSMakeRect(34,253,183,24),11,YES,pale27,NO);
  word27(@"DIFFICULTY",NSMakeRect(34,208,146,24),11,YES,pale27,NO);
  NSArray *tips=@[@"Gentler footing and lower energy costs.",@"Watch your footing and brace on ledges.",@"Less recovery time and a harder climb."];
  word27(tips[t.difficulty],NSMakeRect(34,173,400,24),14,NO,pale27,NO);
  word27(t.advice,NSMakeRect(34,84,414,25),12,NO,t.warning?sun27:pale27,NO);
 }else if(t.page==1){
  word27(@"Pack",NSMakeRect(33,481,102,48),29,YES,white27,NO);
  word27(t.mass,NSMakeRect(138,484,313,39),14,YES,sun27,NO);
  word27(t.advice,NSMakeRect(33,455,411,29),13,NO,t.warning?sun27:pale27,NO);
  for(int i=0;i<2;i++){
   CGFloat y=260-i*43;
   symbol27(i?@"drop.fill":@"fork.knife",NSMakeRect(36,y+7,20,22),i?0x8fcdec:sun27);
   word27(i?@"Water":@"Food",NSMakeRect(69,y,80,36),15,YES,white27,NO);
   word27(i?@"500 g each":@"350 g each",NSMakeRect(145,y,130,36),13,NO,pale27,NO);
  }
  if(t.game==1){
   word27(@"First aid    400 g",NSMakeRect(34,163,165,35),13,YES,pale27,NO);
   word27(@"Shelter    1.05 kg",NSMakeRect(34,124,165,35),13,YES,pale27,NO);
  }else {
   word27(@"Food sits on the left. Water goes on the right.",NSMakeRect(34,158,416,32),14,NO,pale27,NO);
   word27(@"Balance the two to keep your pack steady.",NSMakeRect(34,134,416,32),14,NO,pale27,NO);
  }
  word27(@"Food +36 energy    Water +24 energy, +35 balance, +55 hydration",NSMakeRect(34,85,426,29),13,NO,pale27,NO);
 }else if(t.page==3){
  word27(@"Saved hikes",NSMakeRect(33,462,364,60),32,YES,white27,NO);
  if(t.empty28){
   symbol27(@"bookmark",NSMakeRect(212,291,52,53),sun27);
   word27(@"No saved hikes yet",NSMakeRect(30,225,416,42),21,YES,white27,YES);
   word27(@"Solo and Expedition hikes will appear here.",NSMakeRect(29,196,418,26),14,NO,pale27,YES);
  }else{
   word27(@"Choose a hike to continue.",NSMakeRect(35,439,395,24),14,NO,pale27,NO);
   word27(t.advice,NSMakeRect(184,21,108,38),14,NO,pale27,YES);
  }
 }else{
  word27(@"Controls",NSMakeRect(33,457,364,60),32,YES,white27,NO);
  NSArray *rows=@[@[@"",@"Orange",@"Blue",@"Controller"],@[@"Walk",@"W A S D",@"I J K L",@"Left stick"],@[@"Hurry",@"Shift",@"O",@"RT"],@[@"Brace",@"Space",@"U",@"LT"],@[@"Balance",@"Q / E",@"Y / P",@"LB / RB"],@[@"Eat / drink",@"1 / 2",@"8 / 9",@"X / Y"],@[@"Pass supplies",@"3 / 4",@"6 / 7",@"D-pad ← →"],@[@"Assist",@"Z",@"N",@"A"],@[@"Swap aid / tent",@"F / G",@"F / G",@"Stick clicks"]];
  CGFloat cols[]={34,165,256,333};
  for(int i=0;i<rows.count;i++){
   if(i>0&&i%2)rect27(NSMakeRect(28,418-i*33,422,33),4,0x1b302e);
   for(int j=0;j<4;j++)word27(rows[i][j],NSMakeRect(cols[j],418-i*33,j==0?130:114,33),14,i==0,i?white27:j==1?sun27:j==2?0x8fcdec:pale27,NO);
  }
  word27(@"Look    Drag or arrows      Recenter    C      Zoom    + / −",NSMakeRect(34,111,416,25),14,NO,pale27,NO);
  word27(@"T    Shelter     M    Sound     H    Hide interface     B    Photo",NSMakeRect(34,83,416,25),14,NO,pale27,NO);
  word27(@"Esc or Menu    Pause       S or X    Save while paused",NSMakeRect(34,55,420,25),14,NO,pale27,NO);
  word27(@"Counter a slip by pressing the opposite direction.",NSMakeRect(34,19,433,25),14,YES,sun27,NO);
 }
}
@end
static NSArray *starts27(void){return @[@0,@90,@920,@1108,@1600,@2014,@2400,@3150,@3790,@4190,@4700,@5200,@5395,@5700,@6000,@6800,@9000];}
static NSArray *titles27(void){return @[@"Trailhead",@"Hemple Creek",@"Twentytwo Creek",@"Lower falls",@"Switchbacks",@"Upper falls",@"Talus approach",@"High traverse",@"Wetland",@"Lake outlet",@"West shore",@"Cirque",@"Marsh",@"East shore",@"Descent",@"Valley view",@"Lower forest"];}
// Only enumerate known chapters. The runtime still validates the terrain and
// the full player state before loading a checkpoint.
@interface Hike28:NSObject
@property(copy) NSString *path,*name,*caption,*detail;
@property(strong) NSData *data;
@property(strong) NSDate *modified;
@property NSInteger game,index,position;
@property unsigned long long inode,size;
@end
@implementation Hike28
@end
static BOOL finite28(id n){
 return [n isKindOfClass:NSNumber.class] && CFGetTypeID((__bridge CFTypeRef)n)!=CFBooleanGetTypeID() && isfinite([n doubleValue]);
}
static NSInteger position28(NSDictionary *save,NSInteger game,NSNumber *origin){
 if(![save isKindOfClass:NSDictionary.class]||![save[@"version"] isEqual:@23]||!finite28(save[@"game"])||![save[@"game"] isEqual:@(game)]||
    ![save[@"run"] isKindOfClass:NSString.class]||!finite28(save[@"elapsed"])||[save[@"elapsed"] doubleValue]<0||[save[@"elapsed"] doubleValue]>1e7||
    !finite28(save[@"mode"])||![@[@0,@1,@2] containsObject:save[@"mode"]])return -1;
 NSArray *team=save[@"shared"];
 if(![team isKindOfClass:NSArray.class]||team.count!=2||![save[@"sheltered"] isKindOfClass:NSNumber.class]||
    CFGetTypeID((__bridge CFTypeRef)save[@"sheltered"])!=CFBooleanGetTypeID())return -1;
 for(id owner in team)if(!finite28(owner)||![@[@(-1),@0,@1] containsObject:owner])return -1;
 NSArray *people=save[@"people"];
 if(![people isKindOfClass:NSArray.class]||people.count!=game+1)return -1;
 double lead=0,back=10200;
 for(NSDictionary *h in people){
  if(![h isKindOfClass:NSDictionary.class]||!finite28(h[@"origin25"])||![h[@"origin25"] isEqual:origin]||
     !finite28(h[@"z"])||!finite28(h[@"health"])||[h[@"health"] doubleValue]<=0||!finite28(h[@"energy"])||[h[@"energy"] doubleValue]<=0)return -1;
  double d=-[h[@"z"] doubleValue];if(d<0||d>10200)return -1;
  back=MIN(back,d);lead=MAX(lead,d);
 }
 return back<10200&&lead-back<=1.521?(NSInteger)floor(back):-1;
}
static Hike28 *read28(NSString *dir,NSInteger game,NSInteger index){
 if(!dir.length||game<0||game>1||index<0||index>=starts27().count)return nil;
 NSNumber *origin=starts27()[index];
 NSString *file=[dir stringByAppendingPathComponent:[NSString stringWithFormat:@"lake22-full25-%ld-%@.json",(long)game,origin]];
 NSDictionary *attrs=[NSFileManager.defaultManager attributesOfItemAtPath:file error:nil];
 if(![attrs.fileType isEqual:NSFileTypeRegular])return nil;
 Hike28 *v=[Hike28 new];v.path=file;v.game=game;v.index=index;
 v.modified=attrs.fileModificationDate;v.inode=attrs.fileSystemFileNumber;v.size=attrs.fileSize;
 if(v.size<65536)v.data=[NSData dataWithContentsOfFile:file];
 NSDictionary *save=v.data?[NSJSONSerialization JSONObjectWithData:v.data options:0 error:nil]:nil;
 v.position=position28(save,game,origin);
 v.name=[NSString stringWithFormat:@"%@   ·   %@",game?@"Expedition":@"Solo",titles27()[index]];
 NSString *stamp=[NSDateFormatter localizedStringFromDate:v.modified dateStyle:NSDateFormatterShortStyle timeStyle:NSDateFormatterShortStyle];
 if(v.position<0){
  v.caption=@"Unavailable";v.detail=stamp;
 }else{
  NSInteger seconds=[save[@"elapsed"] integerValue];
  NSString *time=seconds>=3600?[NSString stringWithFormat:@"%ldh %02ldm",seconds/3600,seconds%3600/60]:
   [NSString stringWithFormat:@"%ldm %02lds",seconds/60,seconds%60];
  v.caption=[NSString stringWithFormat:@"%ld m",v.position];
  v.detail=[NSString stringWithFormat:@"%@    ·    %@    ·    %@",@[@"Explore",@"Trek",@"Expert"][[save[@"mode"] integerValue]],time,stamp];
 }
 return v;
}
@interface Resume28:NSButton
@property(strong) Hike28 *hike;
@end
@implementation Resume28
-(BOOL)isFlipped{return NO;}
-(void)drawRect:(NSRect)dirty{
 Hike28 *v=self.hike;unsigned accent=v.game?0x9ed9f5:sun27;
 NSRect b=NSInsetRect(self.bounds,1,1);BOOL remove=self.tag>=200;
 rect27(b,10,self.isHighlighted?0x3d5953:remove?0x182c2a:0x203433);
 if(remove){
  symbol27(@"trash",NSMakeRect(12,32,20,22),self.isHighlighted?0xffb695:pale27);
 }else{
  symbol27(v.game?@"person.2.fill":@"figure.hiking",NSMakeRect(14,50,19,20),accent);
  word27(v.name,NSMakeRect(41,47,213,25),15,YES,white27,NO);
  word27(v.caption,NSMakeRect(253,47,92,25),14,YES,v.position>=0?accent:0xffaa91,YES);
  word27(v.detail,NSMakeRect(15,25,322,21),12,NO,pale27,NO);
  rect27(NSMakeRect(15,13,323,3),1.5,0x48605b);
  if(v.position>=0)rect27(NSMakeRect(15,13,MAX(3.,323.*v.position/10200.),3),1.5,accent);
 }
 if(self.window.firstResponder==self&&NSApp.isFullKeyboardAccessEnabled)
  stroke27([NSBezierPath bezierPathWithRoundedRect:NSInsetRect(b,3,3) xRadius:7 yRadius:7],1,white27);
}
@end
#import "journal30.h"
@interface Loadout25:NSObject<NSWindowDelegate>{
 NSWindow *panel;
 Journal30 *journal;
 Trail27 *trail;
 Sheet27 *sheet;
 NSView *plan,*pack,*help,*library28;
 Choice27 *libraryButton,*previous28,*next28;
 Resume28 *cells28[4][2];
 NSArray<Hike28 *> *hikes28;
 NSInteger page28;
 Hike28 *selected28;
 NSPopUpButton *station;
 Choice27 *modes[3],*levels[3],*resume,*start,*hikers[2],*equipment[6],*supplies[2][5],*shared[2][3];
 NSInteger shoes[2],layer[2],count[2][2],kit[2],route;
 BOOL cancelled,continuing,found;
}
-(NSArray *)choose:(NSString *)root;
@end
@implementation Loadout25
-(NSString *)directory28{
 NSString *dir=NSSearchPathForDirectoriesInDomains(NSApplicationSupportDirectory,NSUserDomainMask,YES).firstObject;
 return [dir stringByAppendingPathComponent:@"Cascadia"];
}
-(void)loadLibrary28{
 NSMutableArray *all=[NSMutableArray array];
 NSString *dir=[self directory28];
 for(int game=0;game<2;game++)for(int i=0;i<starts27().count;i++){
  Hike28 *entry=read28(dir,game,i);if(entry)[all addObject:entry];
 }
 [all sortUsingComparator:^NSComparisonResult(Hike28 *a,Hike28 *b){return [b.modified compare:a.modified];}];
 hikes28=all;
 libraryButton.title=hikes28.count?[NSString stringWithFormat:@"Saved hikes   %ld",(long)hikes28.count]:@"Saved hikes";
 [libraryButton setNeedsDisplay:YES];
}
-(void)showLibrary28{
 NSInteger pages=(hikes28.count+3)/4;
 page28=MAX(0,MIN(pages-1,page28));
 previous28.hidden=next28.hidden=pages<=1;
 previous28.enabled=page28>0;next28.enabled=page28+1<pages;
 trail.empty28=!hikes28.count;
 trail.advice=pages>1?[NSString stringWithFormat:@"%ld  /  %ld",page28+1,pages]:@"";
 for(int i=0;i<4;i++){
  NSInteger ix=4*page28+i;
  Hike28 *v=ix<hikes28.count?hikes28[ix]:nil;
  for(int k=0;k<2;k++){
   Resume28 *b=cells28[i][k];b.hike=v;b.hidden=!v;b.enabled=v&&(k||v.position>=0);
   if(v){
    b.toolTip=[NSString stringWithFormat:@"%@ %@, %@. %@",k?@"Delete":v.position<0?@"Unavailable":@"Resume",v.name,v.caption,v.detail];
    [b setAccessibilityLabel:b.toolTip];
   }
   [b setNeedsDisplay:YES];
  }
 }
}
-(BOOL)confirm28:(Hike28 *)v{
 NSAlert *ask=[NSAlert new];
 ask.messageText=@"Delete this hike?";
 ask.informativeText=[NSString stringWithFormat:@"%@  ·  %@\n%@\n\nThis permanently removes this save from this Mac.",v.name,v.caption,v.detail];
 [ask addButtonWithTitle:@"Cancel"];[ask addButtonWithTitle:@"Delete"];
 ask.buttons[0].keyEquivalent=@"\r";ask.buttons[1].keyEquivalent=@"";
 if(@available(macOS 11.0,*))ask.buttons[1].hasDestructiveAction=YES;
 return [ask runModal]==NSAlertSecondButtonReturn;
}
-(BOOL)unchanged28:(Hike28 *)v{
 // The visible row must still match the exact save after confirmation.
 Hike28 *now=read28([self directory28],v.game,v.index);
 BOOL same=now&&[now.path isEqual:v.path]&&now.inode==v.inode&&now.size==v.size&&[now.modified isEqual:v.modified]&&
  (now.data==v.data||[now.data isEqual:v.data]);
 if(!same){
  NSAlert *a=[NSAlert new];a.messageText=@"This save has changed.";
  a.informativeText=@"Review the updated list and choose again.";[a runModal];
  [self loadLibrary28];[self refresh];
 }
 return same;
}
-(void)useHike28:(Hike28 *)v remove:(BOOL)remove{
 if(!v||(!remove&&v.position<0))return;
 if(remove&&![self confirm28:v])return;
 if(![self unchanged28:v])return;
 if(!remove){
  trail.game=v.game;route=v.index;trail.origin=[starts27()[route] integerValue];
  continuing=YES;[NSApp stopModal];return;
 }
 // unlink cannot recursively remove a directory if the file was swapped.
 if(unlink(v.path.fileSystemRepresentation)!=0){
  NSAlert *a=[NSAlert new];a.messageText=@"Couldn’t delete this hike.";
  a.informativeText=@"Check that you can edit saved hikes on this Mac.";
  [a runModal];
 }
 [self loadLibrary28];[self refresh];
}
-(void)refresh{
 NSInteger g=trail.game,m=trail.difficulty,k=trail.hiker,origin=trail.origin;
 journal.hidden=trail.page!=4;sheet.hidden=trail.hidden=trail.page==4;
 plan.hidden=trail.page!=0;pack.hidden=trail.page!=1;help.hidden=trail.page!=2;library28.hidden=trail.page!=3;
 [station selectItemAtIndex:g==2?0:route];station.enabled=g!=2;
 trail.station=titles27()[station.indexOfSelectedItem];
 for(int j=0;j<3;j++){
  modes[j].chosen=g==j;levels[j].chosen=m==j;
  [modes[j] setAccessibilityValue:@(g==j)];[levels[j] setAccessibilityValue:@(m==j)];
 }
 for(int j=0;j<2;j++){
  hikers[j].hidden=!g;hikers[j].chosen=j==k;
  for(int i=0;i<5;i++)supplies[j][i].chosen=count[k][j]==i;
  for(int i=0;i<3;i++){shared[j][i].hidden=g!=1;shared[j][i].chosen=kit[j]==i;}
 }
 for(int j=0;j<6;j++){
  equipment[j].chosen=j<3?shoes[k]==j:layer[k]==j-3;
  equipment[j].blue=k==1;
 }
 selected28=g==2?nil:read28([self directory28],g,route);
 found=selected28&&selected28.position>=0;
 resume.title=found?[NSString stringWithFormat:@"Continue    ·    %@",selected28.caption]:@"Continue";
 resume.hidden=!found;resume.enabled=found;resume.keyEquivalent=found&&!trail.page?@"\r":@"";
 start.keyEquivalent=!found&&!trail.page?@"\r":@"";
 start.primary=!found;start.title=found?@"Start fresh":g==2?@"Start race   →":@"Set out   →";
 start.frame=NSMakeRect(33,29,found?193:411,49);
 double food=count[k][0],drink=count[k][1],extra=g==1?.4*(kit[0]==k)+1.05*(kit[1]==k):0;
 double mass=3.2+(layer[k]==1?.52:layer[k]==2?-.2:0)+food*.35+drink*.5+extra,imbalance=drink*.5-food*.35;
 NSString *side=fabs(imbalance)<.264?@"Centered":imbalance>0?@"Right heavy":@"Left heavy";
 trail.mass=[NSString stringWithFormat:@"%.2f kg    ·    %@    ·    +%.0f%% effort",mass,side,floor(MAX(0.,10.*(mass-3.2))+.50000001)];
 double need=(10200-origin)*.014*(m==0?.61:m==1?1:1.32)*(1+.17*MAX(0.,mass-3.2)/3.2);
 BOOL low=100+food*36+drink*24<need,thirsty=!low&&drink==0&&(10200-origin)>6900;
 trail.warning=low||thirsty;
 trail.advice=thirsty?@"Pack water for the long stretches.":low?@"Low reserves. Consider extra supplies.":@[@"Boots grip wet rock.",@"Runners favor firm ground.",@"Sandals slip in rain."][shoes[k]];
 if(!trail.warning)trail.advice=[trail.advice stringByAppendingString:@[@"   Shell balances warmth and weight.",@"   Fleece adds 520 g of warmth.",@"   Windbreaker saves 200 g."][layer[k]]];
 if(!trail.page){
  trail.warning=selected28!=nil;
  trail.advice=found?@"Continue with saved gear or start over.":selected28?@"Save unavailable. Open Saved hikes to manage it.":g==2?@"Both racers take turns using Orange’s controls.":@"";
 }
 if(trail.page==3)[self showLibrary28];
 for(NSView *v in (trail.page?pack:plan).subviews){
  if([v isKindOfClass:Choice27.class]){
   Choice27 *b=(Choice27 *)v;
   if(b.tag>=10)[b setAccessibilityValue:@(b.chosen)];
   [b setNeedsDisplay:YES];
  }
 }
 [sheet setNeedsDisplay:YES];[trail setNeedsDisplay:YES];
}
-(void)choose27:(id)sender{
 NSInteger tag=[sender tag],k=trail.hiker;
 if(sender==station){route=station.indexOfSelectedItem;trail.origin=station.selectedItem.tag;}
 else if(tag==1){trail.page=1;trail.hiker=0;}
 else if(tag==2)trail.page=2;
 else if(tag==3){trail.page=0;[self loadLibrary28];}
 else if(tag==70){trail.page=4;[journal open:[self directory28] background:trail.image];}
 else if(tag==7){trail.page=3;page28=0;[self loadLibrary28];}
 else if(tag==8)page28--;
 else if(tag==9)page28++;
 else if([sender isKindOfClass:Resume28.class]){[self useHike28:[sender hike] remove:tag>=200];return;}
 else if(tag==5){[self useHike28:selected28 remove:NO];return;}
 else if(tag==4){
  Hike28 *slot=trail.game==2?nil:read28([self directory28],trail.game,route);
  if(slot){
   NSAlert *ask=[NSAlert new];ask.messageText=@"Start over?";
   ask.informativeText=[NSString stringWithFormat:@"%@  ·  %@\n\nYour next save will replace this hike, even when you close the app.",slot.name,slot.caption];
   [ask addButtonWithTitle:@"Cancel"];[ask addButtonWithTitle:@"Start over"];
   ask.buttons[0].keyEquivalent=@"\r";ask.buttons[1].keyEquivalent=@"";
   if(@available(macOS 11.0,*))ask.buttons[1].hasDestructiveAction=YES;
   if([ask runModal]!=NSAlertSecondButtonReturn){[self refresh];return;}
   if(![self unchanged28:slot])return;
  }
  continuing=NO;[NSApp stopModal];return;
 }
 else if(tag==6){cancelled=YES;[NSApp stopModal];return;}
 else if(tag>=10&&tag<13){trail.game=tag-10;trail.origin=trail.game==2?0:[starts27()[route] integerValue];}
 else if(tag>=20&&tag<23)trail.difficulty=tag-20;
 else if(tag>=30&&tag<32)trail.hiker=tag-30;
 else if(tag>=40&&tag<43)shoes[k]=tag-40;
 else if(tag>=43&&tag<46)layer[k]=tag-43;
 else if(tag>=50&&tag<60)count[k][(tag-50)/5]=(tag-50)%5;
 else if(tag>=60&&tag<66)kit[(tag-60)/3]=(tag-60)%3;
 [self refresh];
}
-(void)back30:(id)sender{trail.page=0;[self loadLibrary28];[self refresh];}
-(BOOL)windowShouldClose:(id)sender{cancelled=YES;[NSApp stopModal];return NO;}
-(void)savePreview:(NSString *)filename{
 NSView *v=panel.contentView;
 [v displayIfNeeded];
 NSBitmapImageRep *rep=[v bitmapImageRepForCachingDisplayInRect:v.bounds];
 [v cacheDisplayInRect:v.bounds toBitmapImageRep:rep];
 [[rep representationUsingType:NSBitmapImageFileTypePNG properties:@{}] writeToFile:filename atomically:YES];
}
-(NSArray *)choose:(NSString *)root{
 panel=[[NSWindow alloc] initWithContentRect:NSMakeRect(0,0,966,590) styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskFullSizeContentView backing:NSBackingStoreBuffered defer:NO];
 panel.releasedWhenClosed=NO;panel.title=@"Trailward   /   Lake 22";panel.delegate=self;
 panel.titlebarAppearsTransparent=YES;panel.titleVisibility=NSWindowTitleHidden;
 panel.appearance=[NSAppearance appearanceNamed:NSAppearanceNameDarkAqua];panel.backgroundColor=ink27(pine27);
 trail=[[Trail27 alloc] initWithFrame:NSMakeRect(0,0,490,590)];
 trail.image=[[NSImage alloc] initWithContentsOfFile:[root stringByAppendingPathComponent:@"forest25.jpg"]];
 sheet=[[Sheet27 alloc] initWithFrame:NSMakeRect(490,0,476,590)];sheet.trail=trail;
 [panel.contentView addSubview:trail];[panel.contentView addSubview:sheet];
 plan=[[NSView alloc] initWithFrame:sheet.bounds];[sheet addSubview:plan];
 pack=[[NSView alloc] initWithFrame:sheet.bounds];[sheet addSubview:pack];
 help=[[NSView alloc] initWithFrame:sheet.bounds];[sheet addSubview:help];
 library28=[[NSView alloc] initWithFrame:sheet.bounds];[sheet addSubview:library28];
 journal=[[Journal30 alloc] initWithFrame:panel.contentView.bounds];[panel.contentView addSubview:journal];
 Choice27 *closeJournal=choice27(journal,self,71,NSMakeRect(35,517,116,40),@"←   Trailhead");
 closeJournal.action=@selector(back30:);closeJournal.compact=YES;closeJournal.keyEquivalent=@"\e";
 choice27(plan,self,70,NSMakeRect(176,524,82,40),@"Journal");
 libraryButton=choice27(plan,self,7,NSMakeRect(263,524,127,40),@"Saved hikes");
 previous28=choice27(library28,self,8,NSMakeRect(33,21,121,38),@"Previous");
 next28=choice27(library28,self,9,NSMakeRect(323,21,121,38),@"Next");
 for(int i=0;i<4;i++)for(int k=0;k<2;k++){
  Resume28 *b=cells28[i][k]=[[Resume28 alloc] initWithFrame:NSMakeRect(k?398:33,348-i*92,k?46:354,86)];
  b.tag=(k?200:100)+i;b.bordered=NO;b.title=@"";b.target=self;
  b.action=@selector(choose27:);b.focusRingType=NSFocusRingTypeNone;[library28 addSubview:b];
 }
 [self loadLibrary28];
 trail.difficulty=1;kit[1]=1;
 for(int j=0;j<2;j++){count[j][0]=2;count[j][1]=1;}
 Choice27 *exit=choice27(plan,self,6,NSMakeRect(391,524,54,40),@"Quit");exit.compact=YES;exit.keyEquivalent=@"\e";
 for(int j=0;j<3;j++){
  Choice27 *b=modes[j]=choice27(plan,self,10+j,NSMakeRect(33,442-74*j,411,67),@[@"Solo",@"Expedition",@"Race"][j]);
  b.glyph=@[@"figure.hiking",@"person.2.fill",@"stopwatch"][j];
  b.subtitle=@[@"Take the trail at your own pace.",@"Share supplies with a second hiker.",@"Take turns. Each fall adds five seconds."][j];
  b.toolTip=b.subtitle;
  levels[j]=choice27(plan,self,20+j,NSMakeRect(167+j*93,202,91,36),@[@"Explore",@"Trek",@"Expert"][j]);
 }
 station=[[Station27 alloc] initWithFrame:NSMakeRect(167,246,277,36) pullsDown:NO];
 for(int j=0;j<starts27().count;j++){
  [station addItemWithTitle:[NSString stringWithFormat:@"%@    ·    %@ m",titles27()[j],starts27()[j]]];
  station.lastItem.tag=[starts27()[j] integerValue];
 }
 station.font=font27(14,YES);station.target=self;station.action=@selector(choose27:);
 [station setAccessibilityLabel:@"Starting point"];[plan addSubview:station];
 choice27(plan,self,1,NSMakeRect(33,116,200,43),@"Pack and gear");
 choice27(plan,self,2,NSMakeRect(243,116,201,43),@"Controls");
 resume=choice27(plan,self,5,NSMakeRect(233,29,211,49),@"Continue   →");resume.primary=YES;
 start=choice27(plan,self,4,NSMakeRect(33,29,411,49),@"Set out   →");
 for(NSView *v in @[pack,help,library28]){
  Choice27 *back=choice27(v,self,3,NSMakeRect(26,532,84,31),@"←   Back");
  back.compact=YES;back.keyEquivalent=@"\e";
 }
 for(int j=0;j<2;j++){
  hikers[j]=choice27(pack,self,30+j,NSMakeRect(231+j*109,531,105,35),j?@"Blue":@"Orange");
  for(int i=0;i<5;i++){
   Choice27 *b=supplies[j][i]=choice27(pack,self,50+j*5+i,NSMakeRect(234+i*42,260-j*43,41,36),@(i).stringValue);
   [b setAccessibilityLabel:[NSString stringWithFormat:@"%@ %@",j?@"Water":@"Food",@(i)]];
   b.toolTip=j?@"Restores up to 24 energy, 35 balance and 55 hydration.":@"Restores up to 36 energy.";
  }
  for(int i=0;i<3;i++){
   Choice27 *b=shared[j][i]=choice27(pack,self,60+3*j+i,NSMakeRect(190+i*85,163-j*39,84,34),@[@"Orange",@"Blue",@"Leave"][i]);
   [b setAccessibilityLabel:[NSString stringWithFormat:@"%@ %@",j?@"Shelter":@"First aid",b.title]];
  }
 }
 for(int j=0;j<6;j++){
  Choice27 *b=equipment[j]=choice27(pack,self,40+j,NSMakeRect(33+(j%3)*139,383-(j/3)*78,133,73),@[@"Boots",@"Runners",@"Sandals",@"Rain shell",@"Fleece",@"Windbreaker"][j]);
  b.gear=j;b.toolTip=@[@"Grip on wet, uneven ground.",@"Faster on firm ground.",@"Low grip in rain.",@"Balances warmth and pack weight.",@"Adds 520 g for extra insulation.",@"Saves 200 g but chills faster in rain."][j];
 }
 Choice27 *done=choice27(pack,self,3,NSMakeRect(33,29,411,49),@"Done");done.primary=YES;done.keyEquivalent=@"\r";
 [self refresh];[panel center];
 if([NSProcessInfo.processInfo.environment[@"CASCADIA_PREVIEW27"] isEqual:@"1"]){
  [self savePreview:@"launch-plan.png"];
  [self choose27:libraryButton];[self savePreview:@"launch-saves.png"];
  [self choose27:[library28 viewWithTag:3]];
  [self choose27:modes[1]];
  trail.page=1;[self refresh];[self savePreview:@"launch-pack.png"];
  trail.page=2;[self refresh];[self savePreview:@"launch-controls.png"];return nil;
 }
 [panel makeKeyAndOrderFront:nil];[NSApp runModalForWindow:panel];[panel orderOut:nil];
 if(cancelled)return nil;
 NSString *game=[NSString stringWithFormat:@"--game=%ld",(long)trail.game];
 NSString *startArg=[NSString stringWithFormat:@"--start=%ld",(long)trail.origin];
 if(continuing)return @[game,startArg,@"--continue"];
 return @[game,startArg,[NSString stringWithFormat:@"--layers=%ld,%ld",(long)layer[0],(long)layer[1]],[NSString stringWithFormat:@"--mode=%ld",(long)trail.difficulty],
  [NSString stringWithFormat:@"--packs=%ld,%ld,%ld,%ld",(long)count[0][0],(long)count[0][1],(long)count[1][0],(long)count[1][1]],
  [NSString stringWithFormat:@"--shoes=%ld,%ld",(long)shoes[0],(long)shoes[1]],
  [NSString stringWithFormat:@"--team=%ld,%ld",(long)(kit[0]==2?-1:kit[0]),(long)(kit[1]==2?-1:kit[1])]];
}
@end
@interface Camp27:NSView
@property(strong) NSImage *image;
@end
@implementation Camp27
-(void)drawRect:(NSRect)dirty{
 bg27(self.image,self.bounds,.5);mark27(26,130);
 word27(@"T R A I L W A R D",NSMakeRect(72,120,300,38),14,YES,white27,NO);
 word27(@"Setting out for Lake 22",NSMakeRect(26,29,390,46),23,YES,white27,NO);
}
@end
static NSWindow *waiting27(NSString *root){
 NSWindow *w=[[NSWindow alloc] initWithContentRect:NSMakeRect(0,0,430,180) styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskFullSizeContentView backing:NSBackingStoreBuffered defer:NO];
 w.title=@"Trailward";w.titlebarAppearsTransparent=YES;w.titleVisibility=NSWindowTitleHidden;
 Camp27 *card=[[Camp27 alloc] initWithFrame:w.contentView.bounds];
 card.image=[[NSImage alloc] initWithContentsOfFile:[root stringByAppendingPathComponent:@"forest25.jpg"]];
 [w.contentView addSubview:card];
 NSProgressIndicator *bar=[[NSProgressIndicator alloc] initWithFrame:NSMakeRect(25,16,380,11)];
 bar.indeterminate=YES;bar.controlSize=NSControlSizeSmall;[bar startAnimation:nil];[card addSubview:bar];
 [w center];[w makeKeyAndOrderFront:nil];return w;
}
