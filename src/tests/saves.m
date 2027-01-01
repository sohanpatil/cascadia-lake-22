#import "../launch27.h"
@interface SavedHikesTest:Loadout25
@property(copy) NSString *temporary;
@end
@implementation SavedHikesTest
-(NSString *)directory28{return self.temporary;}
-(void)fixture:(NSInteger)i group:(BOOL)group{
 NSNumber *origin=starts27()[i];
 NSDictionary *p=@{@"origin25":origin,@"z":@(-[origin doubleValue]-105),@"health":@100,@"energy":@90};
 NSDictionary *save=@{@"version":@23,@"mode":@1,@"game":@(group?1:0),@"run":@"test",@"elapsed":@4210,@"people":group?@[p,p]:@[p],@"sheltered":@NO,@"shared":@[@0,@1]};
 NSString *path=[self.temporary stringByAppendingPathComponent:[NSString stringWithFormat:@"lake22-full25-%d-%@.json",group,origin]];
 NSCAssert([[NSJSONSerialization dataWithJSONObject:save options:0 error:nil] writeToFile:path atomically:YES],@"Fixture");
 NSCAssert([NSFileManager.defaultManager setAttributes:@{NSFileModificationDate:[NSDate dateWithTimeIntervalSinceNow:i*5-600]} ofItemAtPath:path error:nil],@"Date");
}
-(void)tap:(NSView *)parent tag:(NSInteger)tag{
 NSButton *b=[parent viewWithTag:tag];NSCAssert(b&&b.enabled&&!b.hidden,@"Missing button %ld",tag);[b performClick:nil];
}
-(void)answer:(BOOL)yes{
 NSTimer *timer=[NSTimer timerWithTimeInterval:.25 repeats:NO block:^(NSTimer *unused){
  NSCAssert([NSApp.modalWindow.defaultButtonCell.title isEqual:@"Cancel"],@"Confirm must default to Cancel");
  [NSApp stopModalWithCode:yes?NSAlertSecondButtonReturn:NSAlertFirstButtonReturn];
 }];
 [[NSRunLoop currentRunLoop] addTimer:timer forMode:NSModalPanelRunLoopMode];
}
-(void)check:(NSTimer *)timer{
 NSInteger test=[timer.userInfo integerValue];
 NSCAssert(!resume.hidden,@"Direct Continue");
 if(test==1){[self tap:plan tag:5];return;}
 if(test==2){[self answer:YES];[self tap:plan tag:4];return;}
 if(test==4){
  [self tap:plan tag:7];
  NSString *path=hikes28.firstObject.path;
  NSCAssert([@"{bad" writeToFile:path atomically:YES encoding:NSUTF8StringEncoding error:nil],@"External change");
  [self answer:YES];
  NSTimer *close=[NSTimer timerWithTimeInterval:.65 repeats:NO block:^(NSTimer *unused){
   NSCAssert([NSApp.modalWindow.defaultButtonCell.title isEqual:@"OK"],@"Save changed");
   [NSApp stopModalWithCode:NSAlertFirstButtonReturn];
  }];
  [[NSRunLoop currentRunLoop] addTimer:close forMode:NSModalPanelRunLoopMode];
  [self tap:library28 tag:200];
  NSCAssert(hikes28.count==1&&!cells28[0][0].enabled&&cells28[0][1].enabled&&resume.hidden,@"Keep newer save, block damaged resume");
  [self tap:library28 tag:3];[self tap:plan tag:6];return;
 }
 if(test==3){
  [self tap:plan tag:7];
  [self answer:YES];[self tap:library28 tag:200];
  NSCAssert(!hikes28.count&&resume.hidden&&trail.empty28,@"Empty library");
  [self savePreview:@"empty.png"];
  [self tap:library28 tag:3];[self tap:plan tag:6];return;
 }
 [self savePreview:@"home.png"];
 [self answer:NO];[self tap:plan tag:4];
 [self tap:plan tag:7];
 NSCAssert(hikes28.count==5&&hikes28.firstObject.game==1,@"Newest first");
 [self savePreview:@"saves.png"];
 [self tap:library28 tag:9];
 NSCAssert(page28==1&&cells28[1][0].hidden,@"Last page");
 [self tap:library28 tag:8];
 [self answer:NO];[self tap:library28 tag:201];
 NSCAssert(read28(self.temporary,0,3)!=nil,@"Cancel");
 [self answer:YES];[self tap:library28 tag:201];
 NSCAssert(!read28(self.temporary,0,3)&&hikes28.count==4&&next28.hidden,@"Delete one");
 [self tap:library28 tag:100];
}
@end
int main(void){@autoreleasepool{
 [NSApplication sharedApplication];[NSApp finishLaunching];
 for(int i=0;i<5;i++){
  SavedHikesTest *test=[SavedHikesTest new];
  test.temporary=[NSTemporaryDirectory() stringByAppendingPathComponent:NSUUID.UUID.UUIDString];
  NSCAssert([NSFileManager.defaultManager createDirectoryAtPath:test.temporary withIntermediateDirectories:NO attributes:nil error:nil],@"Test folder");
  [test fixture:0 group:NO];
  if(i==0){
   for(int j=1;j<4;j++)[test fixture:j group:NO];
   [test fixture:9 group:YES];
  }
  NSTimer *timer=[NSTimer timerWithTimeInterval:.12 target:test selector:@selector(check:) userInfo:@(i) repeats:NO];
  [[NSRunLoop currentRunLoop] addTimer:timer forMode:NSModalPanelRunLoopMode];
  NSArray *a=[test choose:NSFileManager.defaultManager.currentDirectoryPath];
  if(i==0)NSCAssert(([a isEqual:@[@"--game=1",@"--start=4190",@"--continue"]]),@"Expedition");
  if(i==1)NSCAssert(([a isEqual:@[@"--game=0",@"--start=0",@"--continue"]]),@"Solo");
  if(i==2)NSCAssert(a.count==7,@"Start over");
  if(i>=3)NSCAssert(!a,@"Cancel");
  [NSFileManager.defaultManager removeItemAtPath:test.temporary error:nil];
  NSLog(@"Saved hikes case %d passed",i);
 }
 return 0;
}}
