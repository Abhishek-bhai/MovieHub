from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from django.db.models import Count, Avg
from django.utils import timezone
from datetime import timedelta
from .models import User, WatchHistory, Watchlist, LoginHistory
from .serializers import UserSerializer


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_stats(request):
    now = timezone.now()
    week_ago = now - timedelta(days=7)
    total_users = User.objects.count()
    new_users = User.objects.filter(date_joined__gte=week_ago).count()
    total_watches = WatchHistory.objects.count()
    total_watchlist = Watchlist.objects.count()
    active_users = WatchHistory.objects.filter(watched_at__gte=week_ago).values('user').distinct().count()
    avg_rating = WatchHistory.objects.aggregate(Avg('rating'))['rating__avg'] or 0
    return Response({
        'total_users': total_users,
        'new_users_this_week': new_users,
        'total_watches': total_watches,
        'total_watchlist_items': total_watchlist,
        'active_users_this_week': active_users,
        'avg_rating': round(avg_rating, 2),
    })


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_users(request):
    users = User.objects.all().order_by('-date_joined')[:50]
    data = []
    for u in users:
        data.append({
            'id': u.id,
            'username': u.username,
            'email': u.email,
            'is_active': u.is_active,
            'is_staff': u.is_staff,
            'date_joined': u.date_joined,
            'watches': WatchHistory.objects.filter(user=u).count(),
            'watchlist': Watchlist.objects.filter(user=u).count(),
        })
    return Response(data)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_ban_user(request, user_id):
    try:
        u = User.objects.get(id=user_id)
        if u.is_staff:
            return Response({'error': 'Cannot ban admin'}, status=400)
        u.is_active = not u.is_active
        u.save()
        return Response({'status': 'banned' if not u.is_active else 'unbanned', 'is_active': u.is_active})
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=404)


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def admin_delete_user(request, user_id):
    try:
        u = User.objects.get(id=user_id)
        if u.is_staff:
            return Response({'error': 'Cannot delete admin'}, status=400)
        u.delete()
        return Response({'status': 'deleted'})
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=404)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_activity(request):
    week_ago = timezone.now() - timedelta(days=7)
    daily = []
    for i in range(7):
        day = timezone.now() - timedelta(days=6 - i)
        count = WatchHistory.objects.filter(
            watched_at__date=day.date()
        ).count()
        daily.append({'day': day.strftime('%a'), 'watches': count})
    top_users = (
        WatchHistory.objects.values('user__username')
        .annotate(total=Count('id'))
        .order_by('-total')[:5]
    )
    return Response({'daily_watches': daily, 'top_users': list(top_users)})


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_login_logs(request):
    logs = LoginHistory.objects.select_related('user').order_by('-login_at')[:20]
    data = [{'user': l.user.username, 'ip': l.ip_address, 'at': l.login_at} for l in logs]
    return Response(data)
