#import "../launch27.h"
@interface JournalTest30:Loadout25
@property(copy) NSString *temporary;
@end
@implementation JournalTest30
-(NSString *)directory28{return self.temporary;}
-(void)tap:(NSView *)parent tag:(NSInteger)tag{
 NSButton *b=[parent viewWithTag:tag];NSCAssert(b&&b.enabled&&!b.hidden,@"Missing button %ld",tag);[b performClick:nil];
}
-(void)answer:(BOOL)yes{
 NSTimer *timer=[NSTimer timerWithTimeInterval:.2 repeats:NO block:^(NSTimer *unused){
  NSCAssert([NSApp.modalWindow.defaultButtonCell.title isEqual:@"Cancel"],@"Confirm must default to Cancel");
  [NSApp stopModalWithCode:yes?NSAlertSecondButtonReturn:NSAlertFirstButtonReturn];
 }];
 [[NSRunLoop currentRunLoop] addTimer:timer forMode:NSModalPanelRunLoopMode];
}
-(void)runTest:(NSTimer *)timer{
 [self savePreview:@"results/journal-menu.png"];
 [self tap:plan tag:70];
 NSCAssert(!journal.hidden&&sheet.hidden,@"Journal open");
 [self tap:journal tag:5];
 [self savePreview:@"results/journal-page.png"];
 [self tap:journal tag:1];[self tap:journal tag:2];
 [self answer:NO];[self tap:journal tag:3];
 NSCAssert(![journal viewWithTag:1].hidden,@"Cancel kept page");
 [self answer:YES];[self tap:journal tag:3];
 NSCAssert([journal viewWithTag:1].hidden,@"One entry remains");
 [self answer:YES];[self tap:journal tag:3];
 NSCAssert([journal viewWithTag:3].hidden,@"Empty");
 [self tap:journal tag:71];[self tap:plan tag:6];
}
@end
int main(){@autoreleasepool{
 [NSApplication sharedApplication];[NSApp finishLaunching];
 JournalTest30 *test=[JournalTest30 new];
 test.temporary=[NSTemporaryDirectory() stringByAppendingPathComponent:NSUUID.UUID.UUIDString];
 NSFileManager *fm=NSFileManager.defaultManager;
 NSCAssert([fm createDirectoryAtPath:test.temporary withIntermediateDirectories:NO attributes:nil error:nil],@"Test directory");
 NSData *image=[NSData dataWithContentsOfFile:@"assets/shore.jpg"];
 NSString *url=[@"data:image/jpeg;base64," stringByAppendingString:[image base64EncodedStringWithOptions:0]];
 NSDictionary *entry=@{@"date":@1800000000000,@"origin":@0,@"distance":@10200,@"gain":@545,@"seconds":@8281,@"party":@"Orange + Blue",@"rain":@750,@"falls":@2,@"rescues":@1,@"complete":@YES,@"moments":@[@"First creek",@"Lake 22",@"Caught Blue"],@"photos":@[@{@"image":url,@"at":@960},@{@"image":url,@"at":@5200}]};
 NSData *fixture=[NSJSONSerialization dataWithJSONObject:entry options:0 error:nil];
 NSCAssert(journalEntry30(fixture)&&photo30(entry[@"photos"][0]),@"Visible page");
 NSCAssert(!journalEntry30([@"{}" dataUsingEncoding:NSUTF8StringEncoding])&&!photo30(@{}),@"Reject bad data");
 for(NSString *name in @[@"journal30-123-0.json",@"journal30-456-1.json",@"lake22-full25-1-0.json"]){
  NSCAssert([fixture writeToFile:[test.temporary stringByAppendingPathComponent:name] atomically:YES],@"Fixture");
 }
 NSTimer *timer=[NSTimer timerWithTimeInterval:.12 target:test selector:@selector(runTest:) userInfo:nil repeats:NO];
 [[NSRunLoop currentRunLoop] addTimer:timer forMode:NSModalPanelRunLoopMode];
 [test choose:fm.currentDirectoryPath];
 NSCAssert([fm fileExistsAtPath:[test.temporary stringByAppendingPathComponent:@"lake22-full25-1-0.json"]],@"Keep saves");
 [fm removeItemAtPath:test.temporary error:nil];
 NSLog(@"Journal cases passed");
}}
