#import "launch27.h"

int main(int argc,const char **argv){ @autoreleasepool {
 [NSApplication sharedApplication];
 [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
 [NSApp finishLaunching];
 NSString *root=NSBundle.mainBundle.resourcePath;
 NSString *node=[NSBundle.mainBundle.bundlePath stringByAppendingPathComponent:@"Contents/Helpers/Trailward.app/Contents/MacOS/Trailward"];
 [NSApp activateIgnoringOtherApps:YES];
 NSAlert *dialog=[NSAlert new];
 if(![NSFileManager.defaultManager isExecutableFileAtPath:node]){
  dialog.messageText=@"Trailward is missing its game engine.";
  dialog.informativeText=@"Rebuild the application using pack25.";
  [dialog runModal];return 1;
 }
 for(;;){ @autoreleasepool {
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
 NSWindow *loading=waiting27(root);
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
 if(task.terminationStatus==28||task.terminationStatus==29){
  [loading orderOut:nil];[NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
  [NSApp activateIgnoringOtherApps:YES];
  if(task.terminationStatus==29){
   NSAlert *error=[NSAlert new];error.messageText=@"Couldn’t open this hike.";
   error.informativeText=@"The save was missing or unreadable. No progress was overwritten.";
   [error runModal];
  }
  continue;
 }
 if(task.terminationStatus){
  NSAlert *a=[NSAlert new];a.messageText=@"Trailward closed unexpectedly.";a.informativeText=@"The browser edition remains available in Trailward.html.";[a runModal];
 }
 return task.terminationStatus;
 }}
}}
