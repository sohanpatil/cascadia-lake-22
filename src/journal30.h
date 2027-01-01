// Local hike journal. Records live beside checkpoints, but neither discovery
// nor deletion ever consults the checkpoint library.
static NSData *pageData30(NSString *path){
 NSDictionary *info=[NSFileManager.defaultManager attributesOfItemAtPath:path error:nil];
 if(![info[NSFileType] isEqual:NSFileTypeRegular]||[info[NSFileSize] unsignedLongLongValue]>=2000000)return nil;
 return [NSData dataWithContentsOfFile:path];
}
static NSDictionary *journalEntry30(NSData *data){
 if(!data)return nil;
 NSDictionary *e=[NSJSONSerialization JSONObjectWithData:data options:0 error:nil];
 if(![e isKindOfClass:NSDictionary.class])return nil;
 for(NSString *key in @[@"origin",@"distance",@"gain",@"seconds",@"rain",@"date",@"falls",@"rescues"]){
  if(!finite28(e[key])||[e[key] doubleValue]<0||[e[key] doubleValue]>([key isEqual:@"date"]?1e14:1e8))return nil;
 }
 if(e[@"sections33"]){
  NSArray *parts=e[@"sections33"];
  if(![parts isKindOfClass:NSArray.class]||parts.count>5100)return nil;
  double end=-1;
  for(NSArray *pair in parts){
   if(![pair isKindOfClass:NSArray.class]||pair.count!=2||!finite28(pair[0])||!finite28(pair[1])||
      [pair[0] doubleValue]<0||[pair[0] doubleValue]<=end||[pair[1] doubleValue]<=[pair[0] doubleValue]||[pair[1] doubleValue]>10200)return nil;
   end=[pair[1] doubleValue];
  }
 }
 if([e[@"origin"] doubleValue]+[e[@"distance"] doubleValue]>10200||
    ![e[@"party"] isKindOfClass:NSString.class]||[e[@"party"] length]>100||
    ![e[@"complete"] isKindOfClass:NSNumber.class]||CFGetTypeID((__bridge CFTypeRef)e[@"complete"])!=CFBooleanGetTypeID()||
    ![e[@"moments"] isKindOfClass:NSArray.class]||[e[@"moments"] count]>100||
    ![e[@"photos"] isKindOfClass:NSArray.class]||[e[@"photos"] count]>3)return nil;
 for(id s in e[@"moments"])if(![s isKindOfClass:NSString.class]||[s length]>256)return nil;
 return e;
}
static NSImage *photo30(NSDictionary *p){
 if(![p isKindOfClass:NSDictionary.class]||!finite28(p[@"at"])||[p[@"at"] doubleValue]<0||[p[@"at"] doubleValue]>10200)return nil;
 NSString *s=p[@"image"],*prefix=@"data:image/jpeg;base64,";
 if(![s isKindOfClass:NSString.class]||![s hasPrefix:prefix])return nil;
 NSData *data=[[NSData alloc] initWithBase64EncodedString:[s substringFromIndex:prefix.length] options:0];
 if(data.length<4||memcmp(data.bytes,"\xff\xd8\xff",3))return nil;
 NSBitmapImageRep *bitmap=[NSBitmapImageRep imageRepWithData:data];
 if(!bitmap||bitmap.pixelsWide>4096||bitmap.pixelsHigh>4096)return nil;
 NSImage *photo=[[NSImage alloc] initWithSize:NSMakeSize(bitmap.pixelsWide,bitmap.pixelsHigh)];
 [photo addRepresentation:bitmap];
 return photo;
}
@interface Journal30:NSView{
 NSString *directory;
 NSArray<NSString *> *pages;
 NSInteger index,photoIndex;
 NSData *current;
 NSDictionary *entry;
 NSImage *fallback;
 NSArray<NSImage *> *photos; NSArray *locations;
 Choice27 *older,*newer,*discard,*frames[3];
}
-(void)open:(NSString *)dir background:(NSImage *)image;
@end
@implementation Journal30
-(instancetype)initWithFrame:(NSRect)frame{
 if((self=[super initWithFrame:frame])){
  older=choice27(self,self,1,NSMakeRect(608,32,112,39),@"←   Older");
  newer=choice27(self,self,2,NSMakeRect(812,32,112,39),@"Newer   →");
  discard=choice27(self,self,3,NSMakeRect(828,519,96,38),@"Delete");
  discard.compact=YES;
  for(int i=0;i<3;i++)frames[i]=choice27(self,self,4+i,NSMakeRect(42+118*i,124,112,35),@"");
 }
 return self;
}
-(void)selectPage{
 current=pages.count?pageData30(pages[index]):nil;
 entry=journalEntry30(current);
 NSMutableArray *images=[NSMutableArray array],*captions=[NSMutableArray array];
 for(NSDictionary *p in entry[@"photos"]){
  NSImage *image=photo30(p);if(!image)continue;
  [images addObject:image];[captions addObject:p[@"at"]];
 }
 photos=images;locations=captions;photoIndex=0;
 for(int i=0;i<3;i++){
  frames[i].hidden=i>=images.count;
  if(i<images.count){
   frames[i].title=[NSString stringWithFormat:@"%.2f km",[locations[i] doubleValue]/1000.];frames[i].chosen=i==0;
   [frames[i] setAccessibilityLabel:[NSString stringWithFormat:@"Photo %d at %@",i+1,frames[i].title]];
   [frames[i] setNeedsDisplay:YES];
  }
 }
 older.hidden=newer.hidden=pages.count<2;
 older.enabled=index+1<pages.count;newer.enabled=index>0;
 discard.hidden=!current;
 [self setNeedsDisplay:YES];
}
-(void)open:(NSString *)dir background:(NSImage *)image{
 directory=dir;fallback=image;
 NSFileManager *fm=NSFileManager.defaultManager;
 NSMutableDictionary *dates=[NSMutableDictionary dictionary];
 for(NSString *file in [fm contentsOfDirectoryAtPath:dir error:nil]){
  if([file rangeOfString:@"^journal30-[0-9]{1,16}-[0-9]{1,10}[.]json\\z" options:NSRegularExpressionSearch].location==NSNotFound)continue;
  NSString *path=[dir stringByAppendingPathComponent:file];
  NSDictionary *a=[fm attributesOfItemAtPath:path error:nil];
  if([a[NSFileType] isEqual:NSFileTypeRegular])dates[path]=a[NSFileModificationDate];
 }
 pages=[dates keysSortedByValueUsingComparator:^NSComparisonResult(NSDate *a,NSDate *b){return [b compare:a];}];
 index=0;[self selectPage];
}
-(void)choose27:(Choice27 *)button{
 if(button.tag==3){
  NSAlert *ask=[NSAlert new];ask.messageText=@"Delete this journal entry?";
  ask.informativeText=@"This removes the entry and its photos from this Mac. Saved hikes are kept.";
  [ask addButtonWithTitle:@"Cancel"];[ask addButtonWithTitle:@"Delete"];
  ask.buttons[0].keyEquivalent=@"\r";ask.buttons[1].keyEquivalent=@"";
  if(@available(macOS 11.0,*))ask.buttons[1].hasDestructiveAction=YES;
  if([ask runModal]!=NSAlertSecondButtonReturn)return;
  NSString *path=pages[index];
  if(![current isEqual:pageData30(path)]||unlink(path.fileSystemRepresentation)){
   NSAlert *error=[NSAlert new];error.messageText=@"Couldn’t delete this entry.";
   error.informativeText=@"The file changed or is unavailable. Check your journal and try again.";[error runModal];
  }
  [self open:directory background:fallback];
 }else if(button.tag>=4){
  photoIndex=button.tag-4;
  for(int i=0;i<3;i++){frames[i].chosen=i==photoIndex;[frames[i] setNeedsDisplay:YES];}
  [self setNeedsDisplay:YES];
 }else{
  index+=button.tag==1?1:-1;
  [self selectPage];
 }
}
-(void)drawRect:(NSRect)dirty{
 rect27(self.bounds,0,pine27);
 word27(@"HIKING   JOURNAL",NSMakeRect(344,520,278,36),13,YES,sun27,YES);
 NSRect picture=NSMakeRect(42,177,528,297);
 [NSGraphicsContext saveGraphicsState];[[NSBezierPath bezierPathWithRoundedRect:picture xRadius:10 yRadius:10] addClip];
 if(photos.count)[photos[photoIndex] drawInRect:picture];
 else bg27(fallback,picture,.4);
 [NSGraphicsContext restoreGraphicsState];
 if(!photos.count)word27(@"B    Take a photo on the trail",NSMakeRect(43,121,500,40),15,NO,pale27,NO);
 if(pages.count>1)word27([NSString stringWithFormat:@"%ld / %lu",index+1,pages.count],NSMakeRect(718,32,96,39),14,YES,pale27,YES);
 if(!entry){
  symbol27(@"book",NSMakeRect(608,361,45,45),sun27);
  word27(pages.count?@"Entry unavailable":@"No entries yet",NSMakeRect(608,293,330,48),28,YES,white27,NO);
  word27(pages.count?@"Try another page.":@"Finish a hike to record your route.",NSMakeRect(608,254,333,36),16,NO,pale27,NO);
  return;
 }
 NSDate *stamp=[NSDate dateWithTimeIntervalSince1970:[entry[@"date"] doubleValue]/1000.];
 NSString *when=[NSDateFormatter localizedStringFromDate:stamp dateStyle:NSDateFormatterMediumStyle timeStyle:NSDateFormatterShortStyle];
 word27(when,NSMakeRect(609,447,320,30),14,YES,sun27,NO);
 word27(@"Lake 22",NSMakeRect(606,393,320,55),39,YES,white27,NO);
 word27([NSString stringWithFormat:@"%@    ·    %@",entry[@"party"],entry[@"sections33"]?@"Sections":[entry[@"complete"] boolValue]?@"Complete":@"Photo notes"],NSMakeRect(609,363,317,34),16,YES,pale27,NO);
 double start=[entry[@"origin"] doubleValue],d=[entry[@"distance"] doubleValue];
 NSInteger t=[entry[@"seconds"] integerValue];
 NSArray *facts=@[[NSString stringWithFormat:@"%.2f km",d/1000.],[NSString stringWithFormat:@"+%@ m",entry[@"gain"]],
  [NSString stringWithFormat:@"%ld:%02ld:%02ld",t/3600,t/60%60,t%60],
  [NSString stringWithFormat:@"%.0f min rain",[entry[@"rain"] doubleValue]/60.],
  [NSString stringWithFormat:@"Falls    %@",entry[@"falls"]],[NSString stringWithFormat:@"Rescues    %@",entry[@"rescues"]]];
 NSArray *icons=@[@"figure.walk",@"mountain.2",@"clock",@"cloud.rain",@"bandage",@"person.2"];
 for(int i=0;i<6;i++){
  int x=609+i%2*159,y=308-i/2*43;
  symbol27(icons[i],NSMakeRect(x,y+6,20,19),sun27);
  word27(facts[i],NSMakeRect(x+30,y,129,32),15,YES,white27,NO);
 }
 NSArray *moments=entry[@"moments"];
 for(NSInteger i=0;i<MIN(3,moments.count);i++)word27(moments[moments.count-1-i],NSMakeRect(609,175-26*i,315,26),14,NO,pale27,NO);
 NSBezierPath *line=[NSBezierPath bezierPath];
 for(int i=0;i<=102;i++){
  NSPoint pt=NSMakePoint(43+525*i/102.,37+(profile27[i]-320)*.14);
  if(i)[line lineToPoint:pt];else [line moveToPoint:pt];
 }
 stroke27(line,2,0x465e57);
 for(NSArray *part in entry[@"sections33"]?:@[@[@(start),@(start+d)]]){
  double a=[part[0] doubleValue],b=[part[1] doubleValue];
  [NSGraphicsContext saveGraphicsState];NSRectClip(NSMakeRect(43+525*a/10200.,32,525*(b-a)/10200.,70));
  stroke27(line,2.4,sun27);[NSGraphicsContext restoreGraphicsState];
 }
 if(photos.count){
  double point=[locations[photoIndex] doubleValue]/100.;
  NSInteger j=MIN(101,(NSInteger)point);
  double elevation=profile27[j]+(profile27[j+1]-profile27[j])*(point-j);
  NSRect marker=NSMakeRect(43+525*point/102.-5,37+(elevation-320)*.14-5,10,10);
  [ink27(white27) setFill];[[NSBezierPath bezierPathWithOvalInRect:marker] fill];
  stroke27([NSBezierPath bezierPathWithOvalInRect:marker],2,pine27);
 }
}
@end
