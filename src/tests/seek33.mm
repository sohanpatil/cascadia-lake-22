// Exercise the packaged pause panel's event handlers in an offscreen window.
// From src use the same Node include path and frameworks as build24.
#include <node_api.h>
#undef NAPI_MODULE
#define NAPI_MODULE(name,setup)
#include "../metal24.mm"
#include <cassert>

int main(){
 @autoreleasepool{
  [NSApplication sharedApplication];
  for(int i=0;i<8;i++){
   NSRect r=actionRect34(i,714);
   assert(pauseAction34(NSMakePoint(NSMidX(r),NSMidY(r)),714)==i);
  }
  assert(pauseAction34(NSMakePoint(600,168),714)==3);
  assert(pauseAction34(NSMakePoint(600,207),714)==5);
  assert(pauseAction34(NSMakePoint(411,245),714)==6);
  assert(pauseAction34(NSMakePoint(410,271),714)==-1);
  hikeWindow24=[[NSWindow alloc] initWithContentRect:rect25(0,0,960,540) styleMask:NSWindowStyleMaskBorderless backing:NSBackingStoreBuffered defer:NO];
  hikeWindow24.releasedWhenClosed=NO;
  mount25(hikeWindow24.contentView);
  FieldPanel25 *panel=panels25[4];
  auto pause=[](NSInteger mode,BOOL ready){
   updateHUD25(@{@"state":@"pause",@"game":@(mode),@"d":@4190.65,@"canSeek33":@(ready),@"msg":@"Saved at 4190 m"});
  };
  NSMutableArray<NSString *> *commands=[NSMutableArray array];
  auto mouse=[&](NSEventType type,NSPoint point,int clicks=1){
   NSEvent *e=[NSEvent mouseEventWithType:type location:[panel convertPoint:point toView:nil] modifierFlags:0 timestamp:NSProcessInfo.processInfo.systemUptime windowNumber:hikeWindow24.windowNumber context:nil eventNumber:1 clickCount:clicks pressure:1];
   return seekEvent33(panel,e,commands);
  };
  auto key=[&](unsigned short code){
   NSEvent *e=[NSEvent keyEventWithType:NSEventTypeKeyDown location:NSZeroPoint modifierFlags:0 timestamp:NSProcessInfo.processInfo.systemUptime windowNumber:hikeWindow24.windowNumber context:nil characters:@"" charactersIgnoringModifiers:@"" isARepeat:NO keyCode:code];
   return seekEvent33(panel,e,commands);
  };
  auto down=NSEventTypeLeftMouseDown,drag=NSEventTypeLeftMouseDragged,up=NSEventTypeLeftMouseUp;
  NSPoint dot=NSMakePoint(32+4190/34.+3,311),target=NSMakePoint(32+5100/34.,309);
  NSPoint cancel=NSMakePoint(501,290),confirm=NSMakePoint(501,237);
  for(int mode:{0,1}){
   pause(mode,YES);
   assert([panel.data[@"msg"] length]>0);
   assert(mouse(down,dot)&&mouse(up,dot));
   assert(panel.destination33==-1&&panel.drag33==Track33::none);
   assert(mouse(down,dot)&&mouse(drag,target)&&mouse(up,target));
   assert(panel.destination33==5100&&commands.count==0);
   assert(mouse(down,cancel)&&panel.destination33==-1);
   mouse(up,cancel);
   assert(mouse(down,cancel,2)&&commands.count==0);
   assert(mouse(down,mapPoint25(4190,true))&&mouse(drag,mapPoint25(5265,true))&&mouse(up,mapPoint25(5265,true)));
   assert(panel.destination33==5265&&mouse(down,confirm));
   assert(commands.count==1&&[commands.lastObject isEqual:@"!5265"]);
   [commands removeAllObjects];
   assert(mouse(down,mapPoint25(4190,false))&&mouse(drag,mapPoint25(3200,false))&&mouse(up,mapPoint25(3200,false)));
   assert(panel.destination33==3200&&key(53)&&commands.count==0);
   assert(key(124)&&panel.destination33==4200&&key(123)&&panel.destination33==-1);
   assert(mouse(down,dot)&&mouse(drag,NSMakePoint(800,310))&&mouse(up,NSMakePoint(800,310)));
   assert(panel.destination33==10199&&key(36)&&[commands.lastObject isEqual:@"!10199"]);
   [commands removeAllObjects];
  }
  pause(2,YES);assert(!mouse(down,dot));
  pause(0,NO);assert(!mouse(down,dot));
  assert(panel.destination33==-1&&commands.count==0);
  [hikeWindow24 close];
  puts("AppKit pause marker drag, confirm, cancel, repeat click, no-op and mode checks passed");
 }
}
