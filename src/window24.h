#pragma once
#import <AppKit/AppKit.h>

// Optional presentation front end. Benchmarks and texture checks never start AppKit.
@interface TrailView24 : NSView
@end
@implementation TrailView24
- (CALayer *)makeBackingLayer { return [CAMetalLayer layer]; }
- (BOOL)acceptsFirstResponder { return YES; }
@end
static NSWindow *hikeWindow24;
static CAMetalLayer *hikeLayer24;
static id<MTLRenderPipelineState> presentPipeline24;
static NSMutableOrderedSet<NSString *> *held24;

static NSString *physicalCode24(unsigned short key){
 // macOS virtual key codes refer to the physical position like KeyboardEvent.code.
 static NSString *const codes[]={
  @"KeyA",@"KeyS",@"KeyD",@"KeyF",@"KeyH",@"KeyG",@"KeyZ",@"KeyX",@"KeyC",@"KeyV",nil,@"KeyB",
  @"KeyQ",@"KeyW",@"KeyE",@"KeyR",@"KeyY",@"KeyT",@"Digit1",@"Digit2",@"Digit3",@"Digit4",@"Digit6",@"Digit5",
  @"Equal",@"Digit9",@"Digit7",@"Minus",@"Digit8",@"Digit0",nil,@"KeyO",@"KeyU",nil,@"KeyI",@"KeyP",
  @"Enter",@"KeyL",@"KeyJ",nil,@"KeyK",nil,nil,nil,nil,@"KeyN",@"KeyM",nil,@"Tab",@"Space",nil,@"Backspace",nil,@"Escape"
 };
 if(key<sizeof(codes)/sizeof(codes[0]))return codes[key];
 switch(key){
  case 76:return @"Enter";
  case 123:return @"ArrowLeft";
  case 124:return @"ArrowRight";
  case 125:return @"ArrowDown";
  case 126:return @"ArrowUp";
  default:return nil;
 }
}

#import <GameController/GameController.h>

// Cocoa draws five small cached panels over the unchanged 4x Metal surface.
static NSColor *ink25(unsigned c,CGFloat a=1){
 return [NSColor colorWithSRGBRed:(c>>16)/255. green:((c>>8)&255)/255. blue:(c&255)/255. alpha:a];
}
static NSString *str25(id s){return [s isKindOfClass:NSString.class]?s:@"";}
static NSArray *list25(id s){return [s isKindOfClass:NSArray.class]?s:@[];}
static double number25(id value){return [value respondsToSelector:@selector(doubleValue)]?[value doubleValue]:0;}
static NSString *field25(id v){return [v respondsToSelector:@selector(stringValue)]?[v stringValue]:str25(v);}
static NSRect rect25(CGFloat x,CGFloat y,CGFloat w,CGFloat h){return NSMakeRect(x,y,w,h);}
static void fill25(CGFloat x,CGFloat y,CGFloat w,CGFloat h,CGFloat r,unsigned color,CGFloat alpha=1){
 if(w<=0||h<=0)return;
 [ink25(color,alpha) setFill];[[NSBezierPath bezierPathWithRoundedRect:rect25(x,y,w,h) xRadius:r yRadius:r] fill];
}
static void label25(NSString *s,CGFloat x,CGFloat y,CGFloat w,CGFloat size,unsigned color,CGFloat weight=NSFontWeightMedium,NSInteger align=0,CGFloat h=0){
 if(!s.length)return;
 NSMutableParagraphStyle *ps=[NSMutableParagraphStyle new];
 ps.alignment=align==0?NSTextAlignmentLeft:align==1?NSTextAlignmentCenter:NSTextAlignmentRight;
 ps.lineBreakMode=h?NSLineBreakByWordWrapping:NSLineBreakByTruncatingTail;
 [s drawInRect:rect25(x,y,w,h?h:ceil(size*1.47)) withAttributes:@{NSFontAttributeName:([NSFont fontWithName:weight>=NSFontWeightSemibold?@"AvenirNext-DemiBold":@"AvenirNext-Medium" size:size]?:[NSFont systemFontOfSize:size weight:weight]),NSForegroundColorAttributeName:ink25(color),NSParagraphStyleAttributeName:ps}];
}
static void stroke25(NSPoint a,NSPoint b,unsigned c,CGFloat weight=1){
 NSBezierPath *path=[NSBezierPath bezierPath];path.lineWidth=weight;[ink25(c) setStroke];[path moveToPoint:a];[path lineToPoint:b];[path stroke];
}
static NSString *clock25(id t){
 if([t isKindOfClass:NSString.class])return t;
 NSInteger sec=MAX(0,(NSInteger)number25(t));
 return [NSString stringWithFormat:@"%ld:%02ld",(long)(sec/60),(long)(sec%60)];
}
static void bar25(CGFloat x,CGFloat y,CGFloat w,CGFloat v,unsigned color){
 fill25(x,y,w,5,2,0x455652);
 fill25(x,y,w*MIN(1.,MAX(0.,v)),5,2,color);
}
static constexpr CGFloat map25[511][3]={{212.53, 94.0, 329.63}, {212.1, 94.85, 328.69}, {211.43, 95.48, 328.74}, {210.63, 96.0, 327.99}, {209.76, 96.3, 327.02}, {208.81, 96.42, 326.23}, {207.87, 96.53, 326.47}, {206.92, 96.64, 334.79}, {205.98, 96.74, 340.94}, {205.03, 96.85, 345.31}, {204.09, 96.96, 349.49}, {203.14, 97.06, 354.84}, {202.2, 97.17, 361.96}, {201.25, 97.27, 368.4}, {200.3, 97.38, 371.07}, {199.36, 97.49, 378.65}, {198.66, 97.57, 382.93}, {197.96, 97.64, 387.63}, {197.25, 97.72, 392.86}, {196.55, 97.8, 398.39}, {195.85, 97.88, 403.86}, {195.15, 97.96, 408.95}, {194.46, 97.86, 413.48}, {193.8, 97.62, 417.44}, {193.14, 97.38, 420.89}, {192.47, 97.14, 423.81}, {191.81, 96.9, 426.11}, {191.12, 96.77, 427.74}, {190.42, 96.71, 428.93}, {189.71, 96.66, 430.13}, {189.01, 96.6, 431.85}, {188.3, 96.54, 434.47}, {187.6, 96.49, 437.97}, {186.89, 96.43, 442.02}, {186.19, 96.38, 446.0}, {185.48, 96.32, 449.29}, {184.78, 96.27, 451.63}, {184.12, 96.03, 453.09}, {183.46, 95.77, 453.91}, {182.81, 95.51, 454.24}, {182.15, 95.25, 454.23}, {181.47, 95.12, 454.11}, {180.76, 95.12, 454.03}, {180.05, 95.12, 454.01}, {179.35, 95.12, 453.96}, {178.64, 95.12, 453.72}, {177.93, 95.12, 453.26}, {177.23, 95.12, 452.68}, {176.52, 95.12, 452.04}, {175.96, 95.12, 451.2}, {175.45, 95.12, 449.8}, {174.94, 95.12, 447.71}, {174.43, 95.12, 445.19}, {173.92, 95.12, 442.82}, {173.42, 95.12, 441.08}, {172.91, 95.12, 440.2}, {172.4, 95.12, 440.16}, {171.83, 95.12, 440.96}, {171.38, 95.35, 442.64}, {171.14, 95.86, 445.01}, {170.74, 96.18, 447.58}, {170.31, 95.81, 449.8}, {169.91, 95.74, 451.36}, {169.65, 96.24, 452.36}, {169.48, 96.78, 453.15}, {169.3, 97.32, 454.14}, {169.08, 97.84, 455.53}, {168.84, 98.36, 457.21}, {168.42, 98.67, 458.8}, {167.88, 98.55, 459.93}, {167.36, 98.31, 460.52}, {166.8, 98.21, 460.85}, {166.29, 98.22, 461.23}, {166.04, 98.72, 461.85}, {165.93, 99.28, 462.73}, {165.77, 99.83, 463.92}, {165.51, 100.33, 465.58}, {165.01, 100.43, 467.98}, {164.54, 100.12, 471.24}, {164.14, 99.76, 475.21}, {163.61, 99.88, 479.69}, {163.1, 100.14, 484.56}, {162.57, 100.36, 489.81}, {162.02, 100.5, 495.32}, {161.46, 100.6, 500.72}, {160.89, 100.59, 505.66}, {160.32, 100.58, 510.19}, {159.78, 100.71, 514.76}, {159.24, 100.9, 519.79}, {158.71, 101.1, 525.14}, {158.39, 101.57, 530.22}, {158.07, 102.04, 534.47}, {157.85, 102.55, 537.83}, {157.74, 103.11, 540.65}, {157.63, 103.67, 543.35}, {157.54, 104.23, 546.2}, {157.53, 104.8, 549.35}, {157.52, 105.37, 552.83}, {157.5, 105.94, 556.46}, {157.44, 106.5, 559.81}, {157.2, 107.02, 562.49}, {156.8, 107.41, 564.43}, {156.29, 107.64, 565.87}, {155.75, 107.7, 567.15}, {155.31, 107.45, 568.48}, {155.11, 106.95, 569.89}, {154.79, 106.51, 571.33}, {154.28, 106.45, 572.8}, {153.74, 106.34, 574.26}, {153.2, 106.23, 575.67}, {152.78, 105.88, 576.99}, {152.24, 105.85, 578.25}, {151.81, 105.51, 579.58}, {151.42, 105.12, 581.11}, {151.03, 104.72, 582.83}, {150.69, 104.29, 584.72}, {150.3, 103.9, 586.79}, {149.98, 103.46, 589.07}, {149.71, 102.98, 591.53}, {149.51, 102.48, 594.05}, {149.14, 102.34, 596.43}, {149.18, 102.89, 598.45}, {149.2, 103.44, 600.0}, {149.27, 103.99, 601.29}, {149.39, 104.52, 602.74}, {149.51, 105.06, 604.72}, {149.62, 105.6, 607.23}, {149.54, 106.14, 609.93}, {149.51, 106.69, 612.44}, {149.64, 107.22, 614.62}, {149.81, 107.74, 616.58}, {149.93, 108.28, 618.41}, {150.05, 108.81, 620.22}, {150.15, 109.35, 622.11}, {150.23, 109.9, 624.13}, {150.33, 110.44, 626.26}, {150.45, 110.98, 628.4}, {150.55, 111.52, 630.53}, {150.56, 112.07, 632.67}, {150.54, 112.62, 634.84}, {150.55, 113.17, 637.05}, {150.46, 113.71, 639.29}, {150.51, 114.25, 641.56}, {150.79, 114.72, 643.81}, {151.06, 115.2, 646.06}, {151.3, 115.7, 648.34}, {151.31, 116.24, 650.64}, {151.0, 116.19, 652.89}, {150.59, 115.82, 655.09}, {150.12, 115.54, 657.42}, {149.62, 115.32, 660.16}, {149.07, 115.27, 663.38}, {148.52, 115.19, 666.73}, {148.47, 115.48, 669.67}, {148.76, 115.94, 671.87}, {149.08, 116.38, 673.45}, {149.32, 116.88, 674.77}, {149.62, 117.33, 676.13}, {149.96, 117.82, 677.66}, {150.27, 118.38, 679.31}, {150.74, 118.82, 681.02}, {151.09, 119.35, 682.84}, {151.08, 119.98, 684.97}, {151.08, 120.61, 687.57}, {151.4, 121.16, 690.47}, {151.63, 121.75, 693.19}, {151.93, 122.29, 695.46}, {152.37, 122.76, 697.49}, {152.69, 123.32, 699.73}, {152.92, 123.9, 702.38}, {152.33, 124.14, 705.18}, {151.62, 124.08, 707.75}, {150.91, 123.99, 709.75}, {150.89, 124.37, 711.01}, {151.46, 124.79, 711.56}, {152.02, 125.23, 711.76}, {152.55, 125.7, 712.24}, {153.0, 126.23, 713.49}, {153.3, 126.87, 715.48}, {153.77, 127.4, 717.86}, {154.31, 127.85, 720.29}, {154.55, 128.48, 722.51}, {154.2, 129.06, 724.33}, {153.68, 129.5, 725.67}, {153.22, 130.02, 726.59}, {152.95, 130.65, 727.26}, {153.02, 131.34, 727.91}, {153.13, 132.04, 728.72}, {153.17, 132.75, 729.8}, {153.25, 133.45, 731.1}, {153.46, 134.13, 732.57}, {153.58, 134.8, 734.14}, {153.49, 135.47, 735.54}, {153.86, 136.01, 736.37}, {154.43, 136.41, 736.52}, {154.94, 136.87, 736.34}, {155.41, 137.38, 736.39}, {155.6, 138.03, 736.86}, {155.83, 138.68, 737.59}, {155.98, 139.36, 738.36}, {156.05, 140.04, 738.98}, {155.78, 140.68, 739.35}, {155.72, 141.36, 739.43}, {155.62, 142.05, 739.24}, {155.39, 142.7, 738.96}, {155.29, 143.38, 738.78}, {154.93, 143.96, 738.78}, {154.82, 144.63, 738.94}, {154.83, 145.32, 739.09}, {154.55, 145.95, 739.07}, {154.47, 146.6, 738.8}, {153.54, 146.67, 739.51}, {152.57, 146.67, 740.53}, {151.61, 146.83, 742.08}, {150.63, 146.85, 744.02}, {149.76, 147.26, 745.63}, {149.08, 147.97, 746.29}, {148.5, 148.73, 746.22}, {147.78, 149.4, 746.27}, {147.25, 150.23, 746.87}, {146.82, 151.1, 747.54}, {145.95, 151.49, 747.83}, {145.44, 152.17, 747.71}, {144.92, 152.99, 747.25}, {144.25, 153.7, 746.46}, {143.62, 154.46, 745.33}, {143.02, 155.24, 744.21}, {142.43, 155.97, 743.59}, {142.74, 156.9, 743.75}, {142.36, 157.4, 744.75}, {141.44, 157.09, 746.14}, {140.5, 157.35, 747.15}, {139.79, 158.02, 747.03}, {139.37, 158.91, 745.6}, {139.11, 159.85, 743.46}, {138.54, 160.61, 741.66}, {138.19, 161.52, 740.83}, {137.87, 162.45, 740.8}, {137.61, 163.39, 740.99}, {137.52, 164.34, 741.02}, {137.47, 165.27, 740.93}, {138.01, 166.07, 740.88}, {138.86, 166.48, 741.16}, {139.13, 167.24, 742.08}, {138.85, 168.13, 743.61}, {139.4, 168.92, 745.41}, {139.61, 169.86, 747.1}, {139.84, 170.77, 748.24}, {139.64, 171.72, 748.5}, {139.9, 172.65, 747.94}, {140.7, 172.88, 746.74}, {141.58, 173.17, 745.09}, {142.46, 173.37, 743.57}, {143.11, 174.09, 742.74}, {143.89, 174.66, 742.61}, {144.49, 175.42, 742.72}, {144.96, 176.22, 742.6}, {145.52, 177.01, 742.16}, {146.19, 177.68, 741.62}, {147.17, 177.79, 741.07}, {148.15, 177.86, 740.51}, {149.13, 177.84, 739.92}, {150.1, 178.0, 739.37}, {151.04, 177.93, 738.93}, {151.93, 177.71, 738.73}, {152.76, 177.23, 739.08}, {153.5, 176.58, 740.27}, {154.2, 175.89, 742.12}, {155.05, 175.41, 744.2}, {155.52, 174.64, 746.24}, {156.04, 173.81, 748.17}, {156.63, 173.03, 749.81}, {157.25, 172.29, 750.72}, {157.58, 171.37, 750.59}, {157.86, 170.43, 749.9}, {158.13, 169.49, 749.33}, {158.04, 168.51, 748.83}, {157.81, 167.57, 747.96}, {157.67, 166.61, 746.64}, {157.78, 165.64, 745.21}, {157.87, 164.66, 743.98}, {157.77, 163.7, 743.16}, {158.13, 162.83, 742.82}, {158.32, 161.89, 742.65}, {158.28, 160.94, 742.28}, {158.18, 159.97, 741.83}, {158.09, 159.0, 741.62}, {157.89, 158.04, 741.71}, {157.61, 157.09, 741.9}, {157.48, 156.12, 741.99}, {156.97, 155.29, 742.0}, {156.7, 154.35, 742.09}, {157.0, 153.41, 741.88}, {157.12, 152.45, 740.95}, {157.12, 151.48, 739.81}, {157.08, 150.52, 739.08}, {156.64, 149.64, 738.66}, {156.17, 148.79, 738.38}, {155.86, 147.86, 738.25}, {155.31, 147.07, 738.37}, {154.47, 146.6, 738.8}, {154.55, 145.95, 739.07}, {154.83, 145.32, 739.09}, {154.82, 144.63, 738.94}, {154.93, 143.96, 738.78}, {155.29, 143.38, 738.78}, {155.39, 142.7, 738.96}, {155.62, 142.05, 739.24}, {155.72, 141.36, 739.43}, {155.78, 140.68, 739.35}, {156.05, 140.04, 738.98}, {155.98, 139.36, 738.36}, {155.83, 138.68, 737.59}, {155.6, 138.03, 736.86}, {155.41, 137.38, 736.39}, {154.94, 136.87, 736.34}, {154.43, 136.41, 736.52}, {153.86, 136.01, 736.37}, {153.49, 135.47, 735.54}, {153.58, 134.8, 734.14}, {153.46, 134.13, 732.57}, {153.25, 133.45, 731.1}, {153.17, 132.75, 729.8}, {153.13, 132.04, 728.72}, {153.02, 131.34, 727.91}, {152.95, 130.65, 727.26}, {153.22, 130.02, 726.59}, {153.68, 129.5, 725.67}, {154.2, 129.06, 724.33}, {154.55, 128.48, 722.51}, {154.31, 127.85, 720.29}, {153.77, 127.4, 717.86}, {153.3, 126.87, 715.48}, {153.0, 126.23, 713.49}, {152.55, 125.7, 712.24}, {152.02, 125.23, 711.76}, {151.46, 124.79, 711.56}, {150.89, 124.37, 711.01}, {150.91, 123.99, 709.75}, {151.62, 124.08, 707.75}, {152.33, 124.14, 705.18}, {152.92, 123.9, 702.38}, {152.69, 123.32, 699.73}, {152.37, 122.76, 697.49}, {151.93, 122.29, 695.46}, {151.63, 121.75, 693.19}, {151.4, 121.16, 690.47}, {151.08, 120.61, 687.57}, {151.08, 119.98, 684.97}, {151.09, 119.35, 682.84}, {150.74, 118.82, 681.02}, {150.27, 118.38, 679.31}, {149.96, 117.82, 677.66}, {149.62, 117.33, 676.13}, {149.32, 116.88, 674.77}, {149.08, 116.38, 673.45}, {148.76, 115.94, 671.87}, {148.47, 115.48, 669.67}, {148.52, 115.19, 666.73}, {149.07, 115.27, 663.38}, {149.62, 115.32, 660.16}, {150.12, 115.54, 657.42}, {150.59, 115.82, 655.09}, {151.0, 116.19, 652.89}, {151.31, 116.24, 650.64}, {151.3, 115.7, 648.34}, {151.06, 115.2, 646.06}, {150.79, 114.72, 643.81}, {150.51, 114.25, 641.56}, {150.46, 113.71, 639.29}, {150.55, 113.17, 637.05}, {150.54, 112.62, 634.84}, {150.56, 112.07, 632.67}, {150.55, 111.52, 630.53}, {150.45, 110.98, 628.4}, {150.33, 110.44, 626.26}, {150.23, 109.9, 624.13}, {150.15, 109.35, 622.11}, {150.05, 108.81, 620.22}, {149.93, 108.28, 618.41}, {149.81, 107.74, 616.58}, {149.64, 107.22, 614.62}, {149.51, 106.69, 612.44}, {149.54, 106.14, 609.93}, {149.62, 105.6, 607.23}, {149.51, 105.06, 604.72}, {149.39, 104.52, 602.74}, {149.27, 103.99, 601.29}, {149.2, 103.44, 600.0}, {149.18, 102.89, 598.45}, {149.14, 102.34, 596.43}, {149.51, 102.48, 594.05}, {149.71, 102.98, 591.53}, {149.98, 103.46, 589.07}, {150.3, 103.9, 586.79}, {150.69, 104.29, 584.72}, {151.03, 104.72, 582.83}, {151.42, 105.12, 581.11}, {151.81, 105.51, 579.58}, {152.24, 105.85, 578.25}, {152.78, 105.88, 576.99}, {153.2, 106.23, 575.67}, {153.74, 106.34, 574.26}, {154.28, 106.45, 572.8}, {154.79, 106.51, 571.33}, {155.11, 106.95, 569.89}, {155.31, 107.45, 568.48}, {155.75, 107.7, 567.15}, {156.29, 107.64, 565.87}, {156.8, 107.41, 564.43}, {157.2, 107.02, 562.49}, {157.44, 106.5, 559.81}, {157.5, 105.94, 556.46}, {157.52, 105.37, 552.83}, {157.53, 104.8, 549.35}, {157.54, 104.23, 546.2}, {157.63, 103.67, 543.35}, {157.74, 103.11, 540.65}, {157.85, 102.55, 537.83}, {158.07, 102.04, 534.47}, {158.39, 101.57, 530.22}, {158.71, 101.1, 525.14}, {159.24, 100.9, 519.79}, {159.78, 100.71, 514.76}, {160.32, 100.58, 510.19}, {160.89, 100.59, 505.66}, {161.46, 100.6, 500.72}, {162.02, 100.5, 495.32}, {162.57, 100.36, 489.81}, {163.1, 100.14, 484.56}, {163.61, 99.88, 479.69}, {164.14, 99.76, 475.21}, {164.54, 100.12, 471.24}, {165.01, 100.43, 467.98}, {165.51, 100.33, 465.58}, {165.77, 99.83, 463.92}, {165.93, 99.28, 462.73}, {166.04, 98.72, 461.85}, {166.29, 98.22, 461.23}, {166.8, 98.21, 460.85}, {167.36, 98.31, 460.52}, {167.88, 98.55, 459.93}, {168.42, 98.67, 458.8}, {168.84, 98.36, 457.21}, {169.08, 97.84, 455.53}, {169.3, 97.32, 454.14}, {169.48, 96.78, 453.15}, {169.65, 96.24, 452.36}, {169.91, 95.74, 451.36}, {170.31, 95.81, 449.8}, {170.74, 96.18, 447.58}, {171.14, 95.86, 445.01}, {171.38, 95.35, 442.64}, {171.83, 95.12, 440.96}, {172.4, 95.12, 440.16}, {172.91, 95.12, 440.2}, {173.42, 95.12, 441.08}, {173.92, 95.12, 442.82}, {174.43, 95.12, 445.19}, {174.94, 95.12, 447.71}, {175.45, 95.12, 449.8}, {175.96, 95.12, 451.2}, {176.52, 95.12, 452.04}, {177.23, 95.12, 452.68}, {177.93, 95.12, 453.26}, {178.64, 95.12, 453.72}, {179.35, 95.12, 453.96}, {180.05, 95.12, 454.01}, {180.76, 95.12, 454.03}, {181.47, 95.12, 454.11}, {182.15, 95.25, 454.23}, {182.81, 95.51, 454.24}, {183.46, 95.77, 453.91}, {184.12, 96.03, 453.09}, {184.78, 96.27, 451.63}, {185.48, 96.32, 449.29}, {186.19, 96.38, 446.0}, {186.89, 96.43, 442.02}, {187.6, 96.49, 437.97}, {188.3, 96.54, 434.47}, {189.01, 96.6, 431.85}, {189.71, 96.66, 430.13}, {190.42, 96.71, 428.93}, {191.12, 96.77, 427.74}, {191.81, 96.9, 426.11}, {192.47, 97.14, 423.81}, {193.14, 97.38, 420.89}, {193.8, 97.62, 417.44}, {194.46, 97.86, 413.48}, {195.15, 97.96, 408.95}, {195.85, 97.88, 403.86}, {196.55, 97.8, 398.39}, {197.25, 97.72, 392.86}, {197.96, 97.64, 387.63}, {198.66, 97.57, 382.93}, {199.36, 97.49, 378.65}, {200.3, 97.38, 371.07}, {201.25, 97.27, 368.4}, {202.2, 97.17, 361.96}, {203.14, 97.06, 354.84}, {204.09, 96.96, 349.49}, {205.03, 96.85, 345.31}, {205.98, 96.74, 340.94}, {206.92, 96.64, 334.79}, {207.87, 96.53, 326.47}, {208.81, 96.42, 326.23}, {209.76, 96.3, 327.02}, {210.63, 96.0, 327.99}, {211.43, 95.48, 328.74}, {212.1, 94.85, 328.69}, {212.53, 94.0, 329.63}};
static NSPoint mapPoint25(double d,bool elevation){
 double k=MIN(510.,MAX(0.,d/20));int i=MIN(509,(int)k);CGFloat f=k-i;
 auto at=[=](int a){return map25[i][a]*(1-f)+map25[i+1][a]*f;};
 if(elevation)return NSMakePoint(60+d*.026,257-(at(2)-325)*.145);
 return NSMakePoint(at(0),at(1));
}
// The elevation profile and the distance bar are both linear in metres.
// The plan view doubles back. Choose the nearest branch to the last marker
// when the outbound and return legs share a stretch of trail.
enum class Track33 { none, line, profile, route };
static NSInteger station33(double d){return (NSInteger)lround(fmin(10199.,fmax(0.,d)));}
static NSInteger route33(NSPoint q,NSInteger last,BOOL captured){
 double closest=captured?INFINITY:121.,spot=-1;
 for(int i=0;i<510;i++){
  double x=map25[i][0],y=map25[i][1],dx=map25[i+1][0]-x,dy=map25[i+1][1]-y;
  double t=fmin(1.,fmax(0.,((q.x-x)*dx+(q.y-y)*dy)/fmax(.000001,dx*dx+dy*dy)));
  double a=x+t*dx-q.x,b=y+t*dy-q.y,s=(i+t)*20.;
  double dist=a*a+b*b;
  if(dist<closest-.000001||(spot>=0&&fabs(dist-closest)<.000001&&fabs(s-last)<fabs(spot-last))){
   closest=dist;spot=s;
  }
 }
 return spot<0?-1:station33(spot);
}
static NSInteger marker33(NSPoint p,NSInteger last,Track33 &track){
 if(track==Track33::none){
  if(NSPointInRect(p,rect25(21,295,322,29)))track=Track33::line;
  else if(NSPointInRect(p,rect25(49,187,287,79)))track=Track33::profile;
  else if(NSPointInRect(p,rect25(124,82,101,105))){
   NSInteger m=route33(p,last,NO);
   if(m>=0)track=Track33::route;
   return m;
  }else return -1;
 }
 if(track==Track33::route)return route33(p,last,YES);
 return station33(track==Track33::line?(p.x-32)*34:(p.x-60)/.026);
}
static void drawMap25(double d,double hover,BOOL movable){
 fill25(24,74,319,216,10,0x071717);
 for(int j=0;j<4;j++){
  stroke25(NSMakePoint(43+j*91,94),NSMakePoint(43+j*91,180),0x223a37);
  stroke25(NSMakePoint(60,196+j*21),NSMakePoint(326,196+j*21),0x223a37);
 }
 label25(@"N ↑",40,86,47,11,0xbed3cd);
 label25(@"Trailhead",237,83,87,11,0xd9e6d8,NSFontWeightSemibold,2);
 label25(@"10.2 km",34,145,55,11,0xc6d8cf);
 label25(@"Lake 22",196,166,98,11,0x8ad4ee);
 label25(@"760",32,189,26,10,0xa7b8af);
 label25(@"325",32,250,26,10,0xa7b8af);
 NSPoint creek=mapPoint25(4200,false);
 
 for(int h=0;h<=1;h++){
  for(int j=0;j<510;j++){
   double a=j*20,b=a+20;
   stroke25(mapPoint25(a,h),mapPoint25(b,h),0x90b4ac,2.6);
   if(d>a)stroke25(mapPoint25(a,h),mapPoint25(MIN(d,b),h),0xffbd77,2.6);
  }
  NSPoint here=mapPoint25(d,h);
  fill25(here.x-5,here.y-5,10,10,5,0xffb269);
  if(hover>=0){
   NSPoint mark=mapPoint25(hover,h);
   fill25(mark.x-6,mark.y-6,12,12,6,0x071717);
   fill25(mark.x-4,mark.y-4,8,8,4,0xf2f8e8);
  }
 }
 if(hover<0||fabs(hover-4200)>190)fill25(creek.x-3,creek.y-3,6,6,3,0x85d2f3);
 double spot=hover<0?d:hover;
 NSString *caption=[NSString stringWithFormat:@"%@    %.0f m    /    %.0f m elevation",hover>=0?@"Preview":movable?@"Drag to move":@"Position",spot,325+(257-mapPoint25(spot,true).y)/.145];
 label25(caption,27,265,308,12,0xe5d6bb,NSFontWeightSemibold,1);
}

static BOOL help27=false;
static BOOL spotifyRunning34(){
 return [NSRunningApplication runningApplicationsWithBundleIdentifier:@"com.spotify.client"].count>0;
}
static void spotify34(){
 // Explicit pause-menu action only. Play is idempotent for an active queue.
 if(spotifyRunning34()){
  NSDictionary *error=nil;
  NSAppleScript *resume=[[NSAppleScript alloc] initWithSource:@"with timeout of 2 seconds\n tell application id \"com.spotify.client\" to play\nend timeout"];
  [resume executeAndReturnError:&error];
  if(!error)return;
 }
 NSWorkspace *workspace=NSWorkspace.sharedWorkspace;
 [workspace openURL:[workspace URLForApplicationWithBundleIdentifier:@"com.spotify.client"]?:[NSURL URLWithString:@"https://open.spotify.com/"]];
}
static NSRect actionRect34(int i, CGFloat w){
 CGFloat width=w-393;
 if(i>=2&&i<=5){
  CGFloat half=(width-6)*.5;
  return NSMakeRect(367+(i%2)*(half+6),74+40*(1+i/2),half,35);
 }
 return NSMakeRect(367,74+40*(i<2?i:i-2),width,35);
}
static int pauseAction34(NSPoint pt,CGFloat w){
 for(int i=0;i<8;i++)if(NSPointInRect(pt,actionRect34(i,w)))return i;
 return -1;
}
static void glyph27(NSString *symbol,CGFloat x,CGFloat y,CGFloat size,unsigned c){
 NSImage *im=[NSImage imageWithSystemSymbolName:symbol accessibilityDescription:nil];
 if(!im)return;
 NSImageSymbolConfiguration *config=[NSImageSymbolConfiguration configurationWithPaletteColors:@[ink25(c)]];
 im=[im imageWithSymbolConfiguration:config];
 [im drawInRect:rect25(x,y,size,size) fromRect:NSZeroRect operation:NSCompositingOperationSourceOver fraction:1 respectFlipped:YES hints:nil];
}
@interface FieldPanel25 : NSView
@property(nonatomic) NSInteger part;
@property(nonatomic) NSInteger hover;
@property(nonatomic) NSInteger destination33;
@property(nonatomic) Track33 drag33;
@property(nonatomic) NSPoint grip33;
@property(nonatomic,strong) NSDictionary *data;
@end
@implementation FieldPanel25
-(BOOL)isFlipped{return YES;}
-(BOOL)isOpaque{return NO;}
-(NSView *)hitTest:(NSPoint)point{return nil;}
-(void)drawRect:(NSRect)dirty{
 NSDictionary *a=self.data;CGFloat w=self.bounds.size.width,h=self.bounds.size.height;
 [[NSColor clearColor]setFill];NSRectFillUsingOperation(dirty,NSCompositingOperationCopy);
 if(!a.count)return;
 if(self.part!=3)fill25(0,0,w,h,12,0x081819,self.part==4?.959:.69);
 if(self.part==0){
  label25(@"LAKE 22",14,10,73,12,0xffdda8,NSFontWeightBold);
  label25([NSString stringWithFormat:@"%@ / %@ m",a[@"d"],a[@"limit"]],88,9,124,13,0xf1f5ec,NSFontWeightSemibold);
  label25(a[@"time"],w-69,9,55,13,0xeef6f2,NSFontWeightSemibold,2);
  bar25(14,32,w-28,number25(a[@"d"])/MAX(1.,number25(a[@"limit"])),0xf6b269);
  label25(a[@"weather"],14,44,w-28,11,0xc6d6cb,NSFontWeightMedium,1);
 }else if(self.part==1||self.part==2){
  int blue=number25(a[@"id"])>0;unsigned color=blue?0x8ad2ff:0xffaa6b;
  fill25(3,10,3,h-20,1.5,color);
  NSArray *icons=@[@"heart.fill",@"bolt.fill",@"figure.walk",@"drop.fill"];
  double values[]={number25(a[@"health"]),number25(a[@"energy"]),number25(a[@"balance"]),number25(a[@"water"])};
  unsigned tint[]={0xf48f79,0xffd28b,0xabe4c7,0x89cff3};
  for(int k=0;k<4;k++){
   CGFloat x=12+(w-22)*.5*(k%2),y=10+23*(k/2);
   unsigned col=values[k]<24?0xff683d:tint[k];
   glyph27(icons[k],x,y,16,col);
   bar25(x+21,y+6,(w-22)*.5-29,values[k]/100,col);
  }
  glyph27(@"fork.knife",13,58,14,color);label25(a[@"food"],32,56,20,13,color);
  glyph27(@"drop",59,58,14,color);label25(a[@"drink"],78,56,20,13,color);
  if([a[@"cold"] boolValue])glyph27(@"snowflake",103,56,17,0xbbe6ff);
  if([a[@"aid"] boolValue])glyph27(@"cross.case.fill",124,57,16,color);
  if([a[@"tent"] boolValue])glyph27(@"tent.fill",145,57,16,[a[@"spent"] boolValue]?0x708880:color);
  if([a[@"cue"] length])glyph27(a[@"cue"],166,55,19,0xffdb9f);
  int shift=(int)number25(a[@"shift"]);
  BOOL planted=[a[@"braced"] boolValue];
  if(shift||planted){
   fill25(w-80,64,66,2,1,0xffffff,.48);
   fill25(w-48,61,2,8,1,0xffffff,.8);
   fill25(w-51+3*shift,61,8,8,4,planted?0x99eac7:0xffac63);
  }
 }else{
  BOOL paused=[a[@"state"] isEqualToString:@"pause"];
  NSInteger game=(NSInteger)number25(a[@"game"]);BOOL duo=game==1;
  label25(paused?@"Trail break":[a[@"summary"] length]?a[@"summary"]:[a[@"finished"] boolValue]?@"Hike complete":@"Hike ended",24,16,w-48,24,0xffefda,NSFontWeightBold);
  label25([NSString stringWithFormat:@"LAKE 22     /     %@ m     /     %@       %@",a[@"d"],a[@"time"],a[@"conditions"]],25,49,w-50,11,0xa5d9c9,NSFontWeightBold);
  BOOL movable=paused&&!help27&&game!=2&&[a[@"canSeek"] boolValue];
  BOOL selecting=movable&&self.destination33>=0;
  double position=number25(a[@"d"]),preview=selecting?self.destination33:self.hover;
  drawMap25(position,preview,movable);
  bar25(32,307,300,position/10200.,0xffb36a);
  if(movable){
   fill25(26+position/34.,303.5,12,12,6,0xffb36a);
   if(preview>=0){
    CGFloat x=32+preview/34.;
    fill25(x-9,300.5,18,18,9,0x071717);
    fill25(x-6,303.5,12,12,6,0xf2f8e8);
   }
  }
  if(selecting){
   label25(duo?@"MOVE TOGETHER":@"TRAIL POSITION",367,81,w-393,11,0x9fc7bb,NSFontWeightBold);
   label25([NSString stringWithFormat:@"%ld m",(long)self.destination33],365,102,w-391,29,0xffefda,NSFontWeightBold);
   label25(@"Updates this hike’s saved position.",367,151,w-393,13,0xc6d9d0);
   for(int k=0;k<2;k++){
    CGFloat y=221+49*k;unsigned fg=k?0xdbe7db:0x132b28;
    fill25(367,y,w-393,41,8,k?0x1a3131:0xffbf78);
    glyph27(k?@"xmark":@"location.fill",382,y+11,18,fg);
    label25(k?@"Cancel":@"Move here",413,y+9,153,16,fg,NSFontWeightSemibold);
    label25(k?@"Esc":@"Return",w-123,y+10,79,14,fg,NSFontWeightMedium,2);
   }
  }else if(paused&&!help27){
   NSArray *actions=@[@"Resume",game==2?@"Timed run":[a[@"save"] boolValue]?@"Save hike":@"Save unavailable",@"Controls",[a[@"hudOff"] boolValue]?@"HUD off":@"HUD on",[a[@"mute"] boolValue]?@"Sound off":@"Sound on",[a[@"mix"] boolValue]?@"Music mix on":@"Music mix off",spotifyRunning34()?@"Resume Spotify":@"Open Spotify",@"Trailhead"];
   NSArray *keycaps=@[@"Esc",game==2?@"":@"S",@"?",@"H",@"M",@"",@"",@"R"];
   NSArray *icons=@[@"play.fill",@"flag.fill",@"gamecontroller.fill",@"eye",@"speaker.wave.2.fill",@"slider.horizontal.3",@"music.note",@"arrow.counterclockwise"];
   for(int k=0;k<8;k++){
    NSRect r=actionRect34(k,w);
    CGFloat x=r.origin.x,y=r.origin.y,width=r.size.width;
    unsigned fg=k?0xdbe7db:0x132b28;
    fill25(x,y,width,r.size.height,7,k?0x1a3131:0xffbf78);
    glyph27(icons[k],x+10,y+9,16,fg);
    label25(actions[k],x+33,y+7,width-39,14,fg,NSFontWeightSemibold);
    label25(keycaps[k],x+width-47,y+8,36,12,fg,NSFontWeightMedium,2);
   }
  }else if(paused){
   label25(@"CONTROLS",367,74,w-393,11,0xf3bc82,NSFontWeightBold);
   label25(number25(a[@"d"])>=920&&number25(a[@"d"])<=1320&&game!=2?@"WASD walk    Shift hurry    Space brace\nR / View rest   Q / E lean   1 / 2 supplies":@"WASD move    Shift hurry    Space brace\nQ / E balance    1 / 2 eat or drink",367,96,w-391,12,0xe9f3e8,NSFontWeightMedium,0,39);
   label25(duo?@"Blue   IJKL move    O hurry    U brace\nY / P balance    8 / 9 eat or drink\nZ / N assist    3 / 4 and 6 / 7 pass supplies\nF / G swap gear    T shelter":@"Arrows look    C recenter    + / − view\nAt a seat, stop on the left for four seconds.\nRelease movement after a fall, then walk\nagain. Rest to catch your breath.",367,139,w-391,12,0xc6d9d0,NSFontWeightMedium,0,68);
   label25(@"GAMEPAD",367,214,w-393,11,0xf3bc82,NSFontWeightBold);
   label25(@"Sticks move / look    LT brace    RT hurry\nLB / RB balance    X / Y eat or drink\nA assist    B recenter    Menu pause\n← → pass    ↑ shelter    ↓ mute    L3 / R3 gear",367,231,w-391,11,0xe9f3e8,NSFontWeightMedium,0,64);
   label25(game==2?@"B   Photo     Race attempts start fresh.":!duo?@"X   Camera   B   Photo   S   Save":@"X   Camera   B   Photo   5 / 0   Point   S   Save",367,298,w-390,12,0xffd8a4);
  }else{
   label25(@"HIKE LOG",365,76,w-390,11,0xf3bc82,NSFontWeightBold);
   label25(a[@"log"],365,100,w-390,13,0xe9f3e8,NSFontWeightMedium,0,190);
  }
  if(selecting)label25(@"←   10 m   →",24,323,319,12,0xa5d9c9,NSFontWeightMedium,1);
  else if([a[@"msg"] length])label25(a[@"msg"],22,323,w-44,12,0xffce9d,NSFontWeightSemibold,1);
  else if(paused&&game!=2&&!help27&&!movable)label25(@"Regain your footing to move",24,323,319,12,0xa5d9c9,NSFontWeightMedium,1);
  fill25(24,h-54,w-48,1,0,0x3e5351);
  BOOL next=game==2&&number25(a[@"leg"])==0;
  label25(paused?(help27?@"The dot follows your weight. Counter the lean or brace.     •     ?    Back":a[@"vitals"]):next?@"Pass the controls to Blue      •      Return or pad A to start":@"R or pad X   Trailhead      •      ⌘ W close",14,h-35,w-28,13,0xdbebe1,NSFontWeightSemibold,1);
 }
}
@end
static FieldPanel25 *panels25[5];
static NSInteger mode25=0;
static NSString *phase25=@"play";
static void mount25(NSView *stage){
 NSRect b=stage.bounds;CGFloat w=b.size.width,h=b.size.height;
 CGFloat bw=MIN(281.,(w-54)/2),mw=MIN(w-40.,714.);
 NSRect frame[]={rect25((w-398)/2,h-83,398,66),rect25(16,16,bw,82),rect25(w-16-bw,16,bw,82),rect25((w-448)/2,h-163,448,70),rect25((w-mw)/2,(h-407)/2,mw,407)};
 for(int i=0;i<5;i++){
  FieldPanel25 *p=[[FieldPanel25 alloc]initWithFrame:frame[i]];p.part=i;p.hover=p.destination33=-1;p.hidden=YES;
  p.wantsLayer=YES;p.layerContentsRedrawPolicy=NSViewLayerContentsRedrawOnSetNeedsDisplay;
  [stage addSubview:p];panels25[i]=p;
 }
}
static void updatePanel25(int i,NSDictionary *data){
 FieldPanel25 *p=panels25[i];BOOL visible=data!=nil;
 if(visible&&![p.data isEqual:data]){p.data=data;[p setNeedsDisplay:YES];}
 if(p.hidden==visible)p.hidden=!visible;
}
static void clearSeek33(FieldPanel25 *panel){
 if(panel.destination33>=0||panel.hover>=0)[panel setNeedsDisplay:YES];
 panel.destination33=panel.hover=-1;panel.drag33=Track33::none;
}
static void updateHUD25(NSDictionary *a){
 NSString *state=str25(a[@"state"]);phase25=state;mode25=(NSInteger)number25(a[@"game"]);
 BOOL canSeek=[state isEqual:@"pause"]&&mode25!=2&&[a[@"canSeek33"] boolValue];
 if(!canSeek)clearSeek33(panels25[4]);
 if([state isEqual:@"play"]&&[a[@"hide"] boolValue]){
  help27=false;for(int i=0;i<5;i++)updatePanel25(i,nil);
  return;
 }
 BOOL active=[state isEqual:@"play"];NSArray *players=list25(a[@"players"]);NSArray *shared=list25(a[@"shared"]);
 NSString *dist=[NSString stringWithFormat:@"%.0f",floor(number25(a[@"d"]))];
 NSString *time=clock25(a[@"time"]?:a[@"elapsed"]);
 NSString *msg=[state isEqual:@"done"]&&[str25(a[@"recap30"]) length]?str25(a[@"recap30"]):str25(a[@"msg"]);
 updatePanel25(0,active?@{@"d":dist,@"time":time,@"weather":[str25(a[@"photo30"]) length]?str25(a[@"photo30"]):str25(a[@"weather"]),@"limit":field25(a[@"limit"]?:@10200)}:nil);
 NSMutableArray *vitals=[NSMutableArray array],*stats=[NSMutableArray array];
 for(int i=0;i<2;i++){
  if(i>=players.count){updatePanel25(i+1,nil);continue;}
  NSDictionary *p=players[i];int blue=number25(p[@"id"])>0;
  NSString *name=blue?@"Blue":@"Orange";NSArray *items=list25(p[@"items"]);
  NSArray *shoes=@[@"Boots",@"Runners",@"Sandals"];
  NSInteger shoe=MAX(0,MIN(2,(NSInteger)number25(p[@"shoe25"])));
  NSString *kit=mode25==1&&shared.count==2?[NSString stringWithFormat:@"%@%@",number25(shared[0])==blue?@"  ·  Aid":@"",number25(shared[1])==blue?@"  ·  Tent":@""]:@"";
  NSString *foot=[NSString stringWithFormat:@"%@%@%@%@",shoes[shoe],[str25(p[@"footing"]) length]?@"  ·  ":@"",str25(p[@"footing"]),kit];
  NSString *gear=items.count==2?[NSString stringWithFormat:@"Food  %@    Water  %@",items[0],items[1]]:@"";
  if(!active)[vitals addObject:[NSString stringWithFormat:@"%@   ♥ %.0f    ⚡ %.0f / %.0f    %.0f%% water   %@",name,ceil(number25(p[@"health"])),ceil(number25(p[@"energy"])),number25(p[@"cap"]),ceil(number25(p[@"water27"])),[str25(p[@"reserve"]) componentsSeparatedByString:@"  ·  "].lastObject]];
  if(!active&&p[@"slips"])[stats addObject:[NSString stringWithFormat:@"%@   •   %.0f%% health\n%.0f / %.0f energy   •   %.0f falls\n%.0f recoveries   •   %.0f partner saves",name,ceil(number25(p[@"health"])),ceil(number25(p[@"energy"])),number25(p[@"cap"]),number25(p[@"slips"]),number25(p[@"catches"]),number25(p[@"assists"])]];
  if(active&&[p[@"impact27"] boolValue]&&![panels25[i+1].data[@"hit"] boolValue]){
   CAGradientLayer *flash=[CAGradientLayer layer];flash.frame=hikeWindow24.contentView.bounds;
   flash.colors=@[(id)ink25(0xb42910,.75).CGColor,(id)ink25(0xb42910,0).CGColor];
   flash.startPoint=CGPointMake(blue?1:0,.5);flash.endPoint=CGPointMake(.5,.5);
   [hikeWindow24.contentView.layer addSublayer:flash];
   CABasicAnimation *fade=[CABasicAnimation animationWithKeyPath:@"opacity"];fade.fromValue=@1;fade.toValue=@0;fade.duration=.85;
   flash.opacity=0;[flash addAnimation:fade forKey:@"bruise"];
   dispatch_after(dispatch_time(DISPATCH_TIME_NOW,NSEC_PER_SEC),dispatch_get_main_queue(),^{[flash removeFromSuperlayer];});
  }
  updatePanel25(i+1,active?@{@"id":@(blue),@"hit":p[@"impact27"]?:@NO,@"water":@(ceil(number25(p[@"water27"]))),@"cold":@(number25(p[@"chill27"])>.38),@"aid":@([kit containsString:@"Aid"]),@"tent":@([kit containsString:@"Tent"]),@"spent":a[@"sheltered"]?:@NO,@"shift":p[@"weight28"]?:@0,@"braced":p[@"braced28"]?:@NO,@"cue":str25(p[@"cue28"]),@"food":items.count?field25(items[0]):@"",@"drink":items.count>1?field25(items[1]):@"",@"reserve":p[@"reserve"]?:@"",@"foot":foot,@"gear":gear,@"health":@(ceil(number25(p[@"health"]))),@"energy":@(ceil(number25(p[@"energy"]))),@"cap":p[@"cap"]?:@100,@"balance":@(round(number25(p[@"balance"])*100))}:nil);
 }
 updatePanel25(3,nil);
 if(active){help27=false;updatePanel25(4,nil);return;}
 NSInteger leg=(NSInteger)number25(a[@"leg"]?:[players.firstObject objectForKey:@"id"]);
 NSString *log=str25(a[@"log"]);
 if(stats.count&&mode25!=2)log=[stats componentsJoinedByString:@"\n\n"];
 if(stats.count&&mode25==2&&a[@"raceScore"]){
  auto score=[](id v)->NSString*{return [v isKindOfClass:NSNumber.class]?[NSString stringWithFormat:@"%.2f s",number25(v)]:@"DNF";};
  NSString *ranking=leg==0?[NSString stringWithFormat:@"Orange    %@",score(a[@"raceScore"])]:[NSString stringWithFormat:@"Orange    %@       Blue    %@",score(a[@"firstScore"]),score(a[@"raceScore"])];
  log=[NSString stringWithFormat:@"%@\nIncludes five seconds per fall.\n\n%@",ranking,stats[0]];
 }
 updatePanel25(4,@{@"hudOff":a[@"hudOff34"]?:@NO,@"mix":a[@"musicMix34"]?:@NO,@"canSeek":@(canSeek),@"conditions":str25(a[@"conditions28"]),@"d":dist,@"time":time,@"vitals":[vitals componentsJoinedByString:@"     "],@"save":a[@"canSave27"]?:@NO,@"mute":a[@"muted27"]?:@NO,@"state":state,@"game":@(mode25),@"summary":str25(a[@"summary"]),@"msg":msg,@"log":log,@"finished":a[@"finished"]?:@NO,@"leg":@(leg)});
}
static void hudInput25(napi_env env,napi_value v){
 size_t n=0;
 if(napi_get_value_string_utf8(env,v,nullptr,0,&n)!=napi_ok||!n||n>65536)return;
 std::string tmp(n+1,0);napi_get_value_string_utf8(env,v,tmp.data(),n+1,&n);
 NSData *data=[NSData dataWithBytesNoCopy:tmp.data() length:n freeWhenDone:NO];
 id packet=[NSJSONSerialization JSONObjectWithData:data options:0 error:nil];
 if([packet isKindOfClass:NSDictionary.class])updateHUD25(packet);
}
static void hover25(){
 FieldPanel25 *view=panels25[4];if(view.hidden||view.destination33>=0)return;
 NSPoint q=[view convertPoint:hikeWindow24.mouseLocationOutsideOfEventStream fromView:nil];
 Track33 track=Track33::none;
 NSInteger d=[view.data[@"canSeek"] boolValue]&&!help27?marker33(q,number25(view.data[@"d"]),track):
  (q.x>=60&&q.x<=326&&q.y>=188&&q.y<=263)?MIN(10200L,lround((q.x-60)/.026)):-1;
 if(view.hover!=d){view.hover=d;[view setNeedsDisplay:YES];}
}

// The cursor only changes the preview. Confirming emits a single ordered
// command into the same event stream as walking and pausing.
static BOOL seekEvent33(FieldPanel25 *panel,NSEvent *e,NSMutableArray *edges){
 // A second click on Cancel would otherwise land on Trailhead, which
 // occupies the same row after the confirmation buttons disappear.
 if(e.type==NSEventTypeLeftMouseDown&&e.clickCount>1&&NSPointInRect([panel convertPoint:e.locationInWindow fromView:nil],panel.bounds))return YES;
 if(help27||![panel.data[@"canSeek"] boolValue])return NO;
 BOOL editing=panel.destination33>=0;
 NSInteger origin=number25(panel.data[@"d"]),last=editing?panel.destination33:origin;
 auto preview=[&](NSInteger d){
  panel.destination33=d==origin?-1:d;
  [panel setNeedsDisplay:YES];
 };
 auto finish=[&](BOOL confirm){
  if(confirm&&editing&&panel.drag33==Track33::none)
   [edges addObject:[NSString stringWithFormat:@"!%ld",(long)panel.destination33]];
  clearSeek33(panel);
 };
 if(e.type==NSEventTypeKeyDown&&!(e.modifierFlags&(NSEventModifierFlagCommand|NSEventModifierFlagControl|NSEventModifierFlagOption))){
  if(e.keyCode==123||e.keyCode==124){
   if(panel.drag33==Track33::none){
    preview(station33(last+(e.keyCode==123?-10:10)));
   }
   return YES;
  }
  if(!editing)return NO;
  if(!e.isARepeat){
   if(e.keyCode==53)finish(NO);
   if((e.keyCode==36||e.keyCode==76)&&panel.drag33==Track33::none)finish(YES);
  }
  return YES;
 }
 if(e.type!=NSEventTypeLeftMouseDown&&e.type!=NSEventTypeLeftMouseDragged&&e.type!=NSEventTypeLeftMouseUp)return NO;
 NSPoint pt=[panel convertPoint:e.locationInWindow fromView:nil];
 Track33 track=e.type==NSEventTypeLeftMouseDown?Track33::none:panel.drag33;
 if(e.type!=NSEventTypeLeftMouseDown&&track==Track33::none)return NO;
 NSInteger d=marker33(pt,last,track);
 if(d>=0){
  // Grabbing an off-centre pixel of the marker should not move the
  // hikers 34 m for each pixel of cursor rounding.
  if(e.type==NSEventTypeLeftMouseDown){
   NSPoint dot=track==Track33::line?NSMakePoint(32+last/34.,309.5):mapPoint25(last,track==Track33::profile);
   panel.grip33=hypot(pt.x-dot.x,pt.y-dot.y)<=7?pt:NSMakePoint(-100,-100);
  }
  if(hypot(pt.x-panel.grip33.x,pt.y-panel.grip33.y)<1.)d=last;
  else panel.grip33=NSMakePoint(-100,-100);
  panel.drag33=e.type==NSEventTypeLeftMouseUp?Track33::none:track;
  preview(d);return YES;
 }
 if(!editing||!NSPointInRect(pt,panel.bounds))return NO;
 if(NSPointInRect(pt,rect25(367,221,panel.bounds.size.width-393,41)))finish(YES);
 if(NSPointInRect(pt,rect25(367,270,panel.bounds.size.width-393,41)))finish(NO);
 return YES;
}

// Merge the two independent input sources without releasing a held key twice.
static NSMutableOrderedSet<NSString *> *padKeys25;
static GCController *slot25[2];
static NSInteger oldMode25=-1;
static void keyDown25(NSString *key,NSMutableArray *edges){
 if(![held24 containsObject:key]&&![padKeys25 containsObject:key])[edges addObject:[@"+" stringByAppendingString:key]];
 [held24 addObject:key];
}
static void keyUp25(NSString *key,NSMutableArray *edges){
 if([held24 containsObject:key]&&![padKeys25 containsObject:key])[edges addObject:[@"-" stringByAppendingString:key]];
 [held24 removeObject:key];
}
#include "buttons25.h"
static PressLatch25 latch25[2];
static void pads25(NSMutableArray *edges){
 auto now=[NSMutableOrderedSet<NSString *> orderedSet];
 NSArray<GCController *> *available=GCController.controllers;
 BOOL removed=NO;
 BOOL duo=mode25==1,paused=[phase25 isEqual:@"pause"],done=[phase25 isEqual:@"done"];
 if(oldMode25!=mode25){slot25[0]=slot25[1]=nil;oldMode25=mode25;for(auto &v:latch25)v.clear();}

 for(int i=0;i<2;i++){
  if(slot25[i]&&![available containsObject:slot25[i]]){removed=YES;slot25[i]=nil;latch25[i].clear();}
 }
 for(GCController *device in available){
  if(device==slot25[0]||device==slot25[1]||!device.extendedGamepad)continue;
  if(!slot25[0])slot25[0]=device;else if(duo&&!slot25[1])slot25[1]=device;
 }
 for(int i=0;i<(duo?2:1);i++){
  GCExtendedGamepad *pad=slot25[i].extendedGamepad;if(!pad)continue;
  auto bind=[&](BOOL down,NSString *key){if(down)[now addObject:key];};
  const unsigned buttons=(pad.buttonA.pressed?1u:0u)|(pad.buttonX.pressed?2u:0u)|(pad.buttonMenu.pressed?4u:0u)|(pad.buttonOptions.pressed?8u:0u);
  unsigned press=latch25[i].poll(buttons);
  // Context-changing buttons fire on their physical press only.
  if(!done)bind(press&4,@"Escape");
  if(paused||done){
   if(paused&&!(press&4)){if(press&1)bind(YES,@"Escape");else bind(press&2,@"PadSave25");}
   else if(done){if(press&2)bind(YES,@"KeyR");else bind(press&1,@"Enter");}
   continue;
  }
  if(press&4)continue;
  bind(press&8,@"PadRest35");
  auto axis=[&](float v,NSString *neg,NSString *pos){
   bind(v<([padKeys25 containsObject:neg]?-.28:-.42),neg);
   bind(v>([padKeys25 containsObject:pos]?.28:.42),pos);
  };
  axis(pad.leftThumbstick.xAxis.value,i?@"KeyJ":@"KeyA",i?@"KeyL":@"KeyD");
  axis(pad.leftThumbstick.yAxis.value,i?@"KeyK":@"KeyS",i?@"KeyI":@"KeyW");
  axis(pad.rightThumbstick.xAxis.value,@"ArrowLeft",@"ArrowRight");
  axis(pad.rightThumbstick.yAxis.value,@"ArrowDown",@"ArrowUp");
  bind(pad.leftTrigger.value>.28,i?@"KeyU":@"Space");bind(pad.rightTrigger.value>.28,i?@"KeyO":@"ShiftLeft");
  bind(pad.leftShoulder.pressed,i?@"KeyY":@"KeyQ");bind(pad.rightShoulder.pressed,i?@"KeyP":@"KeyE");
  bind(pad.buttonY.pressed,i?@"Digit9":@"Digit2");bind(press&2,i?@"Digit8":@"Digit1");
  bind(pad.buttonB.pressed,@"KeyC");bind(pad.dpad.down.pressed,@"KeyM");
  if(duo){
   bind(pad.buttonA.pressed,i?@"KeyN":@"KeyZ");
   bind(pad.dpad.left.pressed,i?@"Digit6":@"Digit3");bind(pad.dpad.right.pressed,i?@"Digit7":@"Digit4");
   bind(pad.dpad.up.pressed,@"KeyT");
   bind(pad.leftThumbstickButton.pressed,@"KeyF");bind(pad.rightThumbstickButton.pressed,@"KeyG");
  }
 }
 for(NSString *key in padKeys25)if(![now containsObject:key]&&![held24 containsObject:key])[edges addObject:[@"-" stringByAppendingString:key]];
 for(NSString *key in now)if(![padKeys25 containsObject:key]&&![held24 containsObject:key])[edges addObject:[@"+" stringByAppendingString:key]];
 padKeys25=now;
 if(removed&&!paused&&!done){[edges removeAllObjects];[edges addObject:@"blur"];[padKeys25 removeAllObjects];[held24 removeAllObjects];}
}

METHOD(open24)
 if(![NSThread isMainThread]||!dev){napi_throw_error(env,NULL,"Initialize Metal on the Node main thread before opening the window.");return NULL;}
 if(hikeWindow24.visible)return NULL;
 [NSApplication sharedApplication];
 [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
 [NSTimer scheduledTimerWithTimeInterval:.08 repeats:NO block:^(NSTimer *timer){
  [NSApp stop:nil];
  [NSApp postEvent:[NSEvent otherEventWithType:NSEventTypeApplicationDefined location:NSZeroPoint modifierFlags:0 timestamp:0 windowNumber:0 context:nil subtype:0 data1:0 data2:0] atStart:NO];
 }];
 [NSApp run];
 NSScreen *screen=NSScreen.mainScreen;
 if(!screen){napi_throw_error(env,NULL,"An interactive Mac desktop is required.");return NULL;}
 NSString *source=@"#include <metal_stdlib>\nusing namespace metal;\n"
 "struct P { float4 p [[position]]; float2 uv; };\n"
 "vertex P screenVertex(uint i [[vertex_id]]){"
 " float2 q=float2((i<<1)&2u,i&2u);"
 " return P{float4(q*2.0-1.0,0.0,1.0),q};}\n"
 "fragment float4 screenPixel(P f [[stage_in]],texture2d<float> image [[texture(0)]]){"
 " constexpr sampler s(coord::normalized,filter::linear,address::clamp_to_edge);"
 " return float4(image.sample(s,f.uv).rgb,1.0);}";
 NSError *err=nil;
 auto lib=[dev newLibraryWithSource:source options:nil error:&err];
 if(!lib){napi_throw_error(env,NULL,err.localizedDescription.UTF8String);return NULL;}
 auto desc=[MTLRenderPipelineDescriptor new];
 desc.vertexFunction=[lib newFunctionWithName:@"screenVertex"];
 desc.fragmentFunction=[lib newFunctionWithName:@"screenPixel"];
 desc.colorAttachments[0].pixelFormat=MTLPixelFormatBGRA8Unorm;
 presentPipeline24=[dev newRenderPipelineStateWithDescriptor:desc error:&err];
 if(!presentPipeline24){napi_throw_error(env,NULL,err.localizedDescription.UTF8String);return NULL;}
 NSRect available=screen.visibleFrame;
 CGFloat k=MAX(1,floor(MIN(80.,MIN((available.size.width-16)/16.,(available.size.height-50)/9.))));
 NSRect bounds=NSMakeRect(0,0,16*k,9*k);
 hikeWindow24=[[NSWindow alloc] initWithContentRect:bounds styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskMiniaturizable backing:NSBackingStoreBuffered defer:NO];
 hikeWindow24.releasedWhenClosed=NO;
 hikeWindow24.title=@"Trailward • Lake 22";
 hikeWindow24.collectionBehavior=NSWindowCollectionBehaviorFullScreenNone;
 TrailView24 *host=[[TrailView24 alloc] initWithFrame:bounds];
 host.wantsLayer=YES;
 NSView *stage=[[NSView alloc] initWithFrame:bounds];stage.wantsLayer=YES;
 hikeWindow24.contentView=stage;[stage addSubview:host];mount25(stage);
 hikeLayer24=(CAMetalLayer*)host.layer;
 REQUIRE([hikeLayer24 isKindOfClass:[CAMetalLayer class]])
 hikeLayer24.device=dev;
 hikeLayer24.pixelFormat=MTLPixelFormatBGRA8Unorm;
 hikeLayer24.opaque=YES;
 hikeLayer24.displaySyncEnabled=YES;
 hikeLayer24.framebufferOnly=YES;
 hikeLayer24.frame=bounds;
 // The game renders display-encoded sRGB. The compositor handles the monitor profile.
 CGColorSpaceRef cs=CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
 hikeLayer24.colorspace=cs;
 CGColorSpaceRelease(cs);

 hikeLayer24.drawableSize=CGSizeMake(1280,720);
 held24=[NSMutableOrderedSet orderedSet];
 [hikeWindow24 center];
 hikeWindow24.collectionBehavior=NSWindowCollectionBehaviorMoveToActiveSpace|NSWindowCollectionBehaviorFullScreenAuxiliary;
 [hikeWindow24 orderFrontRegardless];
 // Keep scripted display samples unobscured. Interactive play uses normal window ordering.
 if(argc&&num(env,a[0]))[hikeWindow24 setLevel:NSFloatingWindowLevel];
 [hikeWindow24 makeKeyAndOrderFront:nil];
 if(@available(macOS 14.0,*)){[NSApp activate];}else{[NSApp activateIgnoringOtherApps:YES];}
 [hikeWindow24 makeFirstResponder:host];
 [hikeWindow24 displayIfNeeded];
 [NSApp updateWindows];
 [CATransaction flush];
 [[NSRunLoop currentRunLoop] runUntilDate:[NSDate dateWithTimeIntervalSinceNow:.18]];
 [CATransaction flush];
 NSLog(@"Trail display visible %d uncovered %d key %d active %d layer %d size %@ display rate %ld",hikeWindow24.visible,!!(hikeWindow24.occlusionState&NSWindowOcclusionStateVisible),hikeWindow24.keyWindow,NSApp.active,host.layer==hikeLayer24,NSStringFromSize(hikeLayer24.drawableSize),(long)screen.maximumFramesPerSecond);
 napi_value hz;napi_create_int32(env,(int)screen.maximumFramesPerSecond,&hz);return hz;
END

METHOD(events24)
 static int activationTries=0;
 if(activationTries++<20&&!NSApp.active){
  if(@available(macOS 14.0,*)){
   NSRunningApplication *parent=[NSRunningApplication runningApplicationWithProcessIdentifier:getppid()];
   if([parent.bundleIdentifier isEqualToString:@"local.trailward.game"]){
    [NSRunningApplication.currentApplication activateFromApplication:parent options:0];
   }
  }
 }
 if(argc&&hikeWindow24){
  size_t len=0;
  if(napi_get_value_string_utf8(env,a[0],nullptr,0,&len)==napi_ok){
   std::string tmp(len+1,0);
   napi_get_value_string_utf8(env,a[0],tmp.data(),tmp.size(),&len);
   NSString *title=[NSString stringWithUTF8String:tmp.c_str()];
   if(title&&![title isEqualToString:hikeWindow24.title])hikeWindow24.title=title;
  }
 }
 if(argc>1&&hikeWindow24){hudInput25(env,a[1]);hover25();}
 // Preserve ordered key edges between frames.
 if(hikeLayer24.drawableSize.width!=1280||hikeLayer24.drawableSize.height!=720)hikeLayer24.drawableSize=CGSizeMake(1280,720);
 auto edges=[NSMutableArray<NSString *> array];
 [CATransaction flush];
 [[NSRunLoop currentRunLoop] runMode:NSDefaultRunLoopMode beforeDate:[NSDate dateWithTimeIntervalSinceNow:0.00001]];
 NSEvent *e;
 while((e=[NSApp nextEventMatchingMask:NSEventMaskAny untilDate:NSDate.distantPast inMode:NSDefaultRunLoopMode dequeue:YES])){
  if([phase25 isEqual:@"pause"]){
   FieldPanel25 *panel=panels25[4];
   if(seekEvent33(panel,e,edges))continue;
   if(e.type==NSEventTypeKeyDown&&e.keyCode==44&&!e.isARepeat){help27=!help27;[panel setNeedsDisplay:YES];continue;}
   if(e.type==NSEventTypeLeftMouseDown&&NSPointInRect([panel convertPoint:e.locationInWindow fromView:nil],panel.bounds)){
    NSPoint pt=[panel convertPoint:e.locationInWindow fromView:nil];
    if(help27){help27=false;[panel setNeedsDisplay:YES];continue;}
    int row=pauseAction34(pt,panel.bounds.size.width);
    if(row>=0){
     if(row==2){help27=true;[panel setNeedsDisplay:YES];continue;}
     if(row==6){spotify34();continue;}
     if(row==1&&(mode25==2||![panel.data[@"save"] boolValue]))continue;
     NSString *key=@[@"Escape",@"KeyS",@"",@"KeyH",@"KeyM",@"MusicMix",@"",@"KeyR"][row];
     keyDown25(key,edges);keyUp25(key,edges);continue;
    }
   }
  }
  if(e.type==NSEventTypeScrollWheel&&[phase25 isEqual:@"play"]&&fabs(e.scrollingDeltaY)>.1){
   NSString *zoom=e.scrollingDeltaY>0?@"Equal":@"Minus";
   keyDown25(zoom,edges);keyUp25(zoom,edges);continue;
  }
  if(e.type==NSEventTypeLeftMouseDragged&&[phase25 isEqual:@"play"]){
   [edges addObject:[NSString stringWithFormat:@"@%.3f:%.3f",e.deltaX,e.deltaY]];continue;
  }
  if(e.type==NSEventTypeKeyDown||e.type==NSEventTypeKeyUp){
   NSString *key=physicalCode24(e.keyCode);
   if(e.type==NSEventTypeKeyUp){if(key){keyUp25(key,edges);}continue;}
   if(e.modifierFlags&NSEventModifierFlagCommand){
    if(e.keyCode==12||e.keyCode==13){[hikeWindow24 close];break;}
    [NSApp sendEvent:e];continue;
   }
   if(key&&!e.isARepeat&&!(e.modifierFlags&(NSEventModifierFlagOption|NSEventModifierFlagControl))){
    keyDown25(key,edges);
   }
   continue;
  }
  [NSApp sendEvent:e];
 }
 [NSApp updateWindows];
 if(!hikeWindow24.keyWindow||!NSApp.active){clearSeek33(panels25[4]);for(auto &v:latch25)v.clear();[padKeys25 removeAllObjects];[held24 removeAllObjects];[edges removeAllObjects];[edges addObject:@"blur"];}
 else{
  if(NSEvent.modifierFlags&NSEventModifierFlagShift)keyDown25(@"ShiftLeft",edges);else keyUp25(@"ShiftLeft",edges);
  pads25(edges);
 }
 NSString *keys=(hikeWindow24.visible||hikeWindow24.miniaturized)?[edges componentsJoinedByString:@","]:@"quit";
 napi_value result;napi_create_string_utf8(env,keys.UTF8String,NAPI_AUTO_LENGTH,&result);
 return result;
END

#include <mutex>
#include <atomic>
static std::mutex displayLock24;
static std::atomic<unsigned long> shown24{0};
static double times24[90000];
METHOD(display24)
 napi_value result;
 std::lock_guard<std::mutex> guard(displayLock24);
 size_t count=MIN(90000ul,shown24.load());
 napi_create_buffer_copy(env,count*sizeof(double),times24,NULL,&result);
 return result;
END
static void present24(id<MTLCommandBuffer> command,id<MTLTexture> image){
 if(!hikeLayer24||!hikeWindow24.visible||hikeWindow24.miniaturized)return;
 id<CAMetalDrawable> drawable=[hikeLayer24 nextDrawable];
 if(!drawable)return;
 auto d=[MTLRenderPassDescriptor renderPassDescriptor];
 d.colorAttachments[0].texture=drawable.texture;
 d.colorAttachments[0].loadAction=MTLLoadActionDontCare;
 d.colorAttachments[0].storeAction=MTLStoreActionStore;
 auto e=[command renderCommandEncoderWithDescriptor:d];
 [e setRenderPipelineState:presentPipeline24];
 [e setFragmentTexture:image atIndex:0];
 [e drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:0 vertexCount:3];
 [e endEncoding];
 [drawable addPresentedHandler:^(id<MTLDrawable> item){
  std::lock_guard<std::mutex> guard(displayLock24);
  unsigned long i=shown24.load();
  if(i<90000){times24[i]=item.presentedTime;shown24.store(i+1);}
 }];
 if(shown24.load()==80)NSLog(@"window visible %d active %d key %d occlusion %lu drawable %@",hikeWindow24.visible,NSApp.active,hikeWindow24.keyWindow,(unsigned long)hikeWindow24.occlusionState,NSStringFromSize(hikeLayer24.drawableSize));
 [command presentDrawable:drawable];
}
