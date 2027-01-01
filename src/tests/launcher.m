#import "../launch27.h"
@interface Inspect27:Loadout25
@end
@implementation Inspect27
// Existing user saves must never participate in a launcher test.
-(NSString *)directory28{return nil;}
-(void)tap:(NSView *)parent tag:(NSInteger)tag{
 NSButton *b=[parent viewWithTag:tag];NSCAssert(b&&b.enabled&&!b.hidden,@"Missing button %ld",tag);[b performClick:nil];
}
-(void)probe:(NSTimer *)timer{
 NSInteger test=[timer.userInfo integerValue];
 if(test==0){
  [self tap:plan tag:4];return;
 }
 if(test==1){
  [station selectItemAtIndex:9];[self choose27:station];
  [self tap:plan tag:11];
  [self tap:plan tag:22];
  [self tap:plan tag:1];
  [self tap:pack tag:41];
  [self tap:pack tag:44];
  [self tap:pack tag:50];
  [self tap:pack tag:59];
  [self tap:pack tag:62];
  [self tap:pack tag:63];
  [self tap:pack tag:31];
  [self tap:pack tag:42];
  [self tap:pack tag:45];
  [self tap:pack tag:54];
  [self tap:pack tag:55];
  [self savePreview:@"launch-blue.png"];
  [self tap:pack tag:3];
  [self tap:plan tag:12];
  NSCAssert(trail.origin==0&&!station.enabled,@"Race lock");
  [self tap:plan tag:11];
  NSCAssert(trail.origin==4190&&station.enabled,@"After race");
  [self savePreview:@"launch-expedition.png"];
  [self tap:plan tag:2];
  [self tap:help tag:3];
  [self tap:plan tag:4];return;
 }
 if(test==2){
  [station selectItemAtIndex:11];[self choose27:station];
  [self tap:plan tag:12];
  [self tap:plan tag:1];
  NSCAssert(shared[0][0].hidden&&!hikers[1].hidden,@"Race gear shown");
  [self tap:pack tag:3];
  [self tap:plan tag:4];return;
 }
 if(test==3){
  if(resume.hidden)[self tap:plan tag:6];
  else [self tap:plan tag:5];return;
 }
}
@end
int main(int argc,char **argv){@autoreleasepool{
 [NSApplication sharedApplication];
 [NSApp finishLaunching];
 for(int i=0;i<4;i++){
  Inspect27 *p=[Inspect27 new];
  NSTimer *timer=[NSTimer timerWithTimeInterval:.1 target:p selector:@selector(probe:) userInfo:@(i) repeats:NO];
  [[NSRunLoop currentRunLoop] addTimer:timer forMode:NSModalPanelRunLoopMode];
  NSArray *a=[p choose:NSFileManager.defaultManager.currentDirectoryPath];
  NSLog(@"Case %d %@",i,a);
  if(i==0)NSCAssert([a[0] isEqual:@"--game=0"]&&[a[4] isEqual:@"--packs=2,1,2,1"],@"Solo");
  if(i==1)NSCAssert([a[0] isEqual:@"--game=1"]&&[a[1] isEqual:@"--start=4190"]&&[a[2] isEqual:@"--layers=1,2"]&&[a[3] isEqual:@"--mode=2"]&&[a[4] isEqual:@"--packs=0,4,4,0"]&&[a[5] isEqual:@"--shoes=1,2"]&&[a[6] isEqual:@"--team=-1,0"],@"Team");
  if(i==2)NSCAssert([a[0] isEqual:@"--game=2"]&&[a[1] isEqual:@"--start=0"],@"Race");
  if(i==3&&a)NSCAssert([a[2] isEqual:@"--continue"],@"Save");
 }return 0;
}}
