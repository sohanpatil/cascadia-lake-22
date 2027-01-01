#import <AppKit/AppKit.h>
int main(){@autoreleasepool{
 NSImage *img=[[NSImage alloc] initWithContentsOfFile:@"Trailward.svg"];
 if(!img)return 1;
 for(NSNumber *num in @[@16,@32,@128,@256,@512])for(int mult=1;mult<=2;mult++){
 NSInteger n=num.integerValue*mult;
 NSBitmapImageRep *b=[[NSBitmapImageRep alloc]initWithBitmapDataPlanes:nil pixelsWide:n pixelsHigh:n bitsPerSample:8 samplesPerPixel:4 hasAlpha:YES isPlanar:NO colorSpaceName:NSDeviceRGBColorSpace bytesPerRow:0 bitsPerPixel:0];
 [NSGraphicsContext saveGraphicsState];NSGraphicsContext.currentContext=[NSGraphicsContext graphicsContextWithBitmapImageRep:b];
 [img drawInRect:NSMakeRect(0,0,n,n)];[NSGraphicsContext restoreGraphicsState];
 NSString *name=[NSString stringWithFormat:@"Trailward.iconset/icon_%@x%@%@.png",num,num,mult==2?@"@2x":@""];
 if(![[b representationUsingType:NSBitmapImageFileTypePNG properties:@{}] writeToFile:name atomically:YES])return 2;
 }
}return 0;}
