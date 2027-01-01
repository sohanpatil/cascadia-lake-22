#import <Cocoa/Cocoa.h>
static NSColor *launchRGB25(unsigned n){
 return [NSColor colorWithSRGBRed:(n>>16)/255. green:((n>>8)&255)/255. blue:(n&255)/255. alpha:1];
}
static NSTextField *launchLabel25(NSView *v,NSString *s,NSRect rect,CGFloat pts,NSFontWeight weight,unsigned color){
 NSTextField *label=[NSTextField labelWithString:s];label.frame=rect;
 label.font=[NSFont systemFontOfSize:pts weight:weight];label.textColor=launchRGB25(color);
 label.lineBreakMode=NSLineBreakByWordWrapping;label.maximumNumberOfLines=3;
 label.cell.wraps=YES;[v addSubview:label];return label;
}
@interface TrailCard25:NSView
@property(strong) NSImage *image;
@end
@implementation TrailCard25
- (void)drawRect:(NSRect)dirty {
 [launchRGB25(0x122224) setFill];NSRectFill(self.bounds);
 if(self.image){
  NSSize size=self.image.size;
  CGFloat height=MIN(size.height,size.width*self.bounds.size.height/self.bounds.size.width);
  [self.image drawInRect:self.bounds fromRect:NSMakeRect(0,(size.height-height)*.64,size.width,height) operation:NSCompositingOperationSourceOver fraction:1];
 }
 NSColor *base=launchRGB25(0x0f1c1f);
 NSGradient *wash=[[NSGradient alloc] initWithStartingColor:[base colorWithAlphaComponent:1] endingColor:[base colorWithAlphaComponent:.08]];
 [wash drawInRect:self.bounds angle:0];
}
@end

@interface Loadout25:NSObject<NSWindowDelegate>{
 NSWindow *panel;
 NSPopUpButton *station26;
 NSSegmentedControl *layers[2],*style,*difficulty,*ration[2],*water[2],*foot[2],*kit[2];
 NSView *cards[2],*team,*guide;
 NSTextField *weight[2],*warning[2],*detail,*controls,*rule,*note;
 NSButton *resume;
 BOOL cancelled,continuing;
}
-(NSArray *)choose:(NSString *)root;
@end
@implementation Loadout25
-(NSSegmentedControl *)selector:(NSView *)host names:(NSArray *)names frame:(NSRect)frame pick:(NSInteger)idx{
 NSSegmentedControl *c=[NSSegmentedControl segmentedControlWithLabels:names trackingMode:NSSegmentSwitchTrackingSelectOne target:self action:@selector(refresh:)];
 c.frame=frame;c.selectedSegment=idx;c.segmentStyle=NSSegmentStyleRounded;
 c.font=[NSFont systemFontOfSize:12 weight:NSFontWeightMedium];c.segmentDistribution=NSSegmentDistributionFillEqually;
 c.selectedSegmentBezelColor=launchRGB25(0x287367);
 [host addSubview:c];return c;
}
-(void)refresh:(id)sender{
 NSInteger g=style.selectedSegment,m=difficulty.selectedSegment;
 station26.enabled=g!=2;if(g==2)[station26 selectItemAtIndex:0];
 NSInteger origin=station26.selectedItem.tag;
 guide.hidden=g!=0;cards[1].hidden=!g;team.hidden=g!=1;
 detail.stringValue=@[@"One hiker • Prepare for the lake and return.",@"Two hikers • Split equipment and support one another.",@"Timed turns • Each fall adds five seconds."][g];
 rule.stringValue=@[@"Gentler footing and lower energy costs.",@"Choose your line or brace over ledges.",@"Less time to recover. Pack for a harder climb."][m];
 for(int i=0;i<2;i++){
  double food=ration[i].selectedSegment,drink=water[i].selectedSegment;
  double extra=g==1?.4*(kit[0].selectedSegment==i)+1.05*(kit[1].selectedSegment==i):0;
  double mass=3.2+(layers[i].selectedSegment==1?.52:layers[i].selectedSegment==2?-.2:0)+food*.35+drink*.5+extra,imbalance=drink*.5-food*.35;
  NSString *side=fabs(imbalance)<.264?@"Centered":imbalance>0?@"Right heavy":@"Left heavy";
  weight[i].stringValue=[NSString stringWithFormat:@"%.2f kg   ·   %@   ·   +%.0f%% load cost",mass,side,floor(MAX(0.,10.*(mass-3.2))+.50000001)];
  double need=(10200-origin)*.014*(m==0?.61:m==1?1:1.32)*(1+.17*MAX(0.,mass-3.2)/3.2);
  BOOL low=100+food*36+drink*24<need;
  BOOL thirsty=!low&&drink==0&&(10200-origin)>6900;
  warning[i].stringValue=thirsty?@"Long hike • Pack water for hydration.":low?@"Low reserve • Consider extra supplies.":@[@"Boots • More grip on wet, uneven ground.",@"Runners • Faster on firm ground.",@"Sandals • Low grip in the rain."][foot[i].selectedSegment];
  warning[i].textColor=launchRGB25((low||thirsty)?0xffc28e:0xb6d3cb);
 }
 NSString *dir=NSSearchPathForDirectoriesInDomains(NSApplicationSupportDirectory,NSUserDomainMask,YES).firstObject;
 NSString *slot=[dir stringByAppendingPathComponent:[NSString stringWithFormat:@"Cascadia/lake22-full25-%ld-%ld.json",(long)g,(long)origin]];
 BOOL found=g<2&&[NSFileManager.defaultManager isReadableFileAtPath:slot];
 resume.enabled=found;resume.hidden=!found;
 note.stringValue=found?@"Continue uses your saved loadout. A new save will replace it.":g==2?@"Race attempts start fresh. Both hikers use Orange’s controls.":@"Esc to pause, then S to save. Checkpoints require steady footing.";
 controls.stringValue=g==1?@"Blue    IJKL   ·   O hurry   ·   U brace   ·   Y / P balance   ·   8 / 9 eat or drink   ·   N assist":@"Camera    Arrow keys to look   ·   C recenter   ·   + / − field of view   ·   M sound   ·   Esc pause";
}
-(void)go:(id)sender{continuing=sender==resume;[NSApp stopModal];}
-(void)cancel:(id)sender{cancelled=YES;[NSApp stopModal];}
-(BOOL)windowShouldClose:(id)sender{[self cancel:nil];return NO;}
-(NSArray *)choose:(NSString *)root{
 panel=[[NSWindow alloc] initWithContentRect:NSMakeRect(0,0,824,618) styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable backing:NSBackingStoreBuffered defer:NO];
 panel.releasedWhenClosed=NO;panel.title=@"Cascadia   /   Trailhead";panel.delegate=self;
 panel.appearance=[NSAppearance appearanceNamed:NSAppearanceNameDarkAqua];
 panel.backgroundColor=launchRGB25(0x101c1f);
 NSView *base=panel.contentView;
 TrailCard25 *banner=[[TrailCard25 alloc] initWithFrame:NSMakeRect(0,518,824,100)];
 banner.image=[[NSImage alloc] initWithContentsOfFile:[root stringByAppendingPathComponent:@"forest25.jpg"]];
 [base addSubview:banner];
 launchLabel25(banner,@"C A S C A D I A    /    W A S H I N G T O N",NSMakeRect(26,67,475,16),10,NSFontWeightBold,0xa0dbc5);
 launchLabel25(banner,@"Lake 22",NSMakeRect(24,25,380,45),36,NSFontWeightBold,0xfff6e5);
 launchLabel25(banner,@"FULL CIRCUIT   •   10.2 km   •   TRAIL 702",NSMakeRect(27,10,435,17),11,NSFontWeightSemibold,0xe6e9de);
 station26=[[NSPopUpButton alloc] initWithFrame:NSMakeRect(520,32,275,30) pullsDown:NO];
 NSArray *starts=@[@0,@90,@920,@1108,@1600,@2014,@2400,@3150,@3790,@4190,@4700,@5200,@5395,@5700,@6000,@6800,@9000];
 NSArray *titles=@[@"Trailhead • full hike",@"Hemple Creek",@"Twentytwo Creek",@"Lower falls",@"Switchbacks",@"Upper falls",@"Talus approach",@"High traverse",@"Wetland",@"Lake outlet",@"West shore",@"Cirque",@"Marsh",@"East shore",@"Descent",@"Valley view",@"Lower forest"];
 for(int j=0;j<starts.count;j++){[station26 addItemWithTitle:[NSString stringWithFormat:@"%@ m  ·  %@",starts[j],titles[j]]];station26.lastItem.tag=[starts[j] integerValue];}
 station26.target=self;station26.action=@selector(refresh:);[banner addSubview:station26];
 style=[self selector:base names:@[@"Solo",@"Expedition",@"Race"] frame:NSMakeRect(24,475,378,28) pick:0];
 difficulty=[self selector:base names:@[@"Explore",@"Trek",@"Expert"] frame:NSMakeRect(422,475,378,28) pick:1];
 detail=launchLabel25(base,@"",NSMakeRect(27,451,390,21),12,NSFontWeightMedium,0xb2c7c0);
 rule=launchLabel25(base,@"",NSMakeRect(425,451,375,21),12,NSFontWeightMedium,0xb2c7c0);
 guide=[[NSView alloc] initWithFrame:NSMakeRect(423,232,376,211)];[base addSubview:guide];
 launchLabel25(guide,@"Choosing a pack",NSMakeRect(19,168,345,26),17,NSFontWeightSemibold,0xe9eade);
 launchLabel25(guide,@"A shell balances warmth and weight. Fleece adds 520 g of insulation. A windbreaker saves 200 g but chills faster in rain.",NSMakeRect(19,99,326,65),13,NSFontWeightRegular,0xc4d2cb);
 launchLabel25(guide,@"Each meal restores 36 energy. Water restores 24 energy, 35 balance and 55 hydration. Balance food on the left with water on the right.",NSMakeRect(19,23,326,65),13,NSFontWeightRegular,0xc4d2cb);
 for(int i=0;i<2;i++){
  NSView *v=cards[i]=[[NSView alloc] initWithFrame:NSMakeRect(25+398*i,232,376,211)];
  [base addSubview:v];v.wantsLayer=YES;v.layer.backgroundColor=launchRGB25(0x1e3033).CGColor;v.layer.cornerRadius=12;
  launchLabel25(v,i?@"BLUE":@"ORANGE",NSMakeRect(16,176,105,20),13,NSFontWeightBold,i?0x91d5ff:0xffab72);
  for(int j=0;j<2;j++){
   launchLabel25(v,j?@"Water   0.50 kg":@"Food     0.35 kg",NSMakeRect(16,143-j*35,118,20),12,NSFontWeightMedium,0xe8eddf);
   NSSegmentedControl *count=[self selector:v names:@[@"0",@"1",@"2",@"3",@"4"] frame:NSMakeRect(139,140-35*j,220,26) pick:j?1:2];
   if(j)water[i]=count;else ration[i]=count;
  }
  foot[i]=[self selector:v names:@[@"Boots",@"Runners",@"Sandals"] frame:NSMakeRect(15,76,346,25) pick:0];
  layers[i]=[self selector:v names:@[@"Rain shell",@"+ Fleece",@"Windbreaker"] frame:NSMakeRect(15,50,346,25) pick:0];
  weight[i]=launchLabel25(v,@"",NSMakeRect(16,26,350,21),13,NSFontWeightSemibold,0xf0f3e7);
  warning[i]=launchLabel25(v,@"",NSMakeRect(16,5,346,20),12,NSFontWeightRegular,0xb6d3cb);
 }
 team=[[NSView alloc] initWithFrame:NSMakeRect(24,189,776,36)];[base addSubview:team];
 for(int i=0;i<2;i++){
  launchLabel25(team,i?@"Shelter  1.05 kg":@"First aid  0.40 kg",NSMakeRect(i*398+2,7,140,20),12,NSFontWeightMedium,0xcbe0d5);
  kit[i]=[self selector:team names:@[@"Orange",@"Blue",@"Leave"] frame:NSMakeRect(139+i*398,5,222,26) pick:i];
 }
 launchLabel25(base,@"Orange    WASD   ·   Shift hurry   ·   Space brace   ·   Q / E balance   ·   1 / 2 eat or drink   ·   Z assist",NSMakeRect(26,158,780,22),13,NSFontWeightMedium,0xe6ebdf);
 controls=launchLabel25(base,@"",NSMakeRect(26,133,780,22),13,NSFontWeightMedium,0xe6ebdf);
 launchLabel25(base,@"Controller    Sticks move / look   ·   LT brace   ·   RT hurry   ·   LB / RB balance   ·   Menu pause",NSMakeRect(26,108,780,22),13,NSFontWeightMedium,0xb5cec5);
 note=launchLabel25(base,@"",NSMakeRect(26,76,778,21),12,NSFontWeightMedium,0xaccbbb);
 NSButton *quit=[NSButton buttonWithTitle:@"Quit" target:self action:@selector(cancel:)];
 quit.keyEquivalent=@"\e";quit.frame=NSMakeRect(19,24,88,36);[base addSubview:quit];
 resume=[NSButton buttonWithTitle:@"Continue" target:self action:@selector(go:)];
 resume.frame=NSMakeRect(497,24,138,36);[base addSubview:resume];
 NSButton *start=[NSButton buttonWithTitle:@"Start hike   →" target:self action:@selector(go:)];
 start.keyEquivalent=@"\r";start.frame=NSMakeRect(640,24,164,36);start.bezelColor=launchRGB25(0x247860);[base addSubview:start];
 [self refresh:nil];[panel center];[panel makeKeyAndOrderFront:nil];[NSApp runModalForWindow:panel];[panel orderOut:nil];
 if(cancelled)return nil;
 NSString *game=[NSString stringWithFormat:@"--game=%ld",(long)style.selectedSegment];
 NSString *startArg=[NSString stringWithFormat:@"--start=%ld",(long)station26.selectedItem.tag];
 if(continuing)return @[game,startArg,@"--continue"];
 return @[game,startArg,[NSString stringWithFormat:@"--layers=%ld,%ld",(long)layers[0].selectedSegment,(long)layers[1].selectedSegment],[NSString stringWithFormat:@"--mode=%ld",(long)difficulty.selectedSegment],
   [NSString stringWithFormat:@"--packs=%ld,%ld,%ld,%ld",(long)ration[0].selectedSegment,(long)water[0].selectedSegment,(long)ration[1].selectedSegment,(long)water[1].selectedSegment],
   [NSString stringWithFormat:@"--shoes=%ld,%ld",(long)foot[0].selectedSegment,(long)foot[1].selectedSegment],
   [NSString stringWithFormat:@"--team=%ld,%ld",(long)(kit[0].selectedSegment==2?-1:kit[0].selectedSegment),(long)(kit[1].selectedSegment==2?-1:kit[1].selectedSegment)]];
}
@end

int main(int argc,const char **argv){ @autoreleasepool {
 [NSApplication sharedApplication];
 [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
 [NSApp finishLaunching];
 NSString *root=NSBundle.mainBundle.resourcePath;
 NSArray *paths=@[[NSHomeDirectory() stringByAppendingPathComponent:@".local/node/bin/node"],@"/usr/local/bin/node",@"/opt/homebrew/bin/node"];
 NSString *node=nil;
 for(NSString *p in paths)if([NSFileManager.defaultManager isExecutableFileAtPath:p]){node=p;break;}
 [NSApp activateIgnoringOtherApps:YES];
 NSAlert *dialog=[NSAlert new];
 if(!node){
  dialog.messageText=@"Cascadia needs the local Node.js runtime.";
  dialog.informativeText=@"The Intel Mac prototype was tested with Node 24.";
  [dialog runModal];return 1;
 }
 NSMutableArray *args=[NSMutableArray arrayWithObjects:@"--expose-gc",[root stringByAppendingPathComponent:@"play24.cjs"],nil];
 BOOL test=argc>1&&(!strcmp(argv[1],"--check")||!strcmp(argv[1],"--tour"));
 if(test){
  for(int i=1;i<argc;i++)[args addObject:[NSString stringWithUTF8String:argv[i]]];
 }else{
  Loadout25 *packer=[Loadout25 new];
  NSArray *choices=[packer choose:root];
  if(!choices)return 0;
  [args addObjectsFromArray:choices];
 }
 NSTask *task=[NSTask new];task.executableURL=[NSURL fileURLWithPath:node];
 task.arguments=args;task.currentDirectoryURL=[NSURL fileURLWithPath:root];
 NSPipe *pipe=[NSPipe pipe];
 if(!test)task.standardOutput=pipe;
 NSError *err=nil;
 if(![task launchAndReturnError:&err]){
  NSAlert *problem=[NSAlert alertWithError:err];[problem runModal];return 1;
 }
 if(test){[task waitUntilExit];return task.terminationStatus;}
 NSWindow *loading=[[NSWindow alloc] initWithContentRect:NSMakeRect(0,0,410,105) styleMask:NSWindowStyleMaskTitled backing:NSBackingStoreBuffered defer:NO];
 loading.title=@"Cascadia";
 NSTextField *label=[NSTextField labelWithString:@"Preparing Lake 22 and compiling Metal shaders…"];
 label.frame=NSMakeRect(22,56,374,24);[loading.contentView addSubview:label];
 NSProgressIndicator *bar=[[NSProgressIndicator alloc] initWithFrame:NSMakeRect(22,24,366,20)];
 bar.indeterminate=YES;[bar startAnimation:nil];[loading.contentView addSubview:bar];[loading center];[loading makeKeyAndOrderFront:nil];
 __block BOOL ready=NO;
 pipe.fileHandleForReading.readabilityHandler=^(NSFileHandle *file){
  NSData *d=[file availableData];
  if(!d.length){file.readabilityHandler=nil;return;}
  NSString *s=[[NSString alloc] initWithData:d encoding:NSUTF8StringEncoding];
  if([s containsString:@"TRAIL_READY"])dispatch_async(dispatch_get_main_queue(),^{ready=YES;});
 };
 while(task.running){
  @autoreleasepool{
   if(ready&&loading.visible){
    if(@available(macOS 14.0,*)){
     NSRunningApplication *app=[NSRunningApplication runningApplicationWithProcessIdentifier:task.processIdentifier];
     if(app)[NSApp yieldActivationToApplication:app];
    }
    [loading orderOut:nil];[NSApp setActivationPolicy:NSApplicationActivationPolicyAccessory];}
   NSEvent *e=[NSApp nextEventMatchingMask:NSEventMaskAny untilDate:[NSDate dateWithTimeIntervalSinceNow:.12] inMode:NSDefaultRunLoopMode dequeue:YES];
   if(e)[NSApp sendEvent:e];[NSApp updateWindows];
  }
 }
 if(task.terminationStatus){
  NSAlert *a=[NSAlert new];a.messageText=@"The Metal prototype closed unexpectedly.";a.informativeText=@"The browser edition remains available in Lake 22 Circuit.html.";[a runModal];
 }
 return task.terminationStatus;
}}
