import re
import yt_dlp
from dotenv import load_dotenv
import os
import base64
from requests import post,get
import json

script_dir = os.path.dirname(os.path.abspath(__file__))
songs_dir = os.path.join(os.path.dirname(script_dir), 'songs')
os.makedirs(songs_dir, exist_ok=True)
load_dotenv()

client_id = os.getenv("CLIENT_ID")
client_secret = os.getenv("CLIENT_SECRET")

def sanitize_filename(name):
    return re.sub(r'[\\/*?:"<>|]', "", name)

def get_token():
    auth_string = client_id + ":" + client_secret
    auth_bytes = auth_string.encode("utf-8")
    auth_base64 = str(base64.b64encode(auth_bytes),"utf-8")
    
    url = "https://accounts.spotify.com/api/token"
    headers = {
        "Authorization": "Basic " + auth_base64,
        "Content-type": "application/x-www-form-urlencoded"
    }
    data = {"grant_type":"client_credentials"}
    
    result = post(url,headers = headers,data=data)
    json_result = json.loads(result.content)
    token = json_result["access_token"]
    return token

def get_yt_link(query):
    url = f'https://youtube.googleapis.com/youtube/v3/search?maxResults=1&q={query}&key=AIzaSyDMo8RHFKNFyGAJDbeVSkAKUY_QoOLpXQE'
    headers = {'Accept': 'application/json'}
    
    result = get(url,headers=headers)
    json_result = result.json()["items"][0]["id"]["videoId"]

    return json_result
    
def find_songs(token,playlist_id="6EyO0zLTAXXiWJwhyT3UQO"):
    url = f"https://api.spotify.com/v1/playlists/{playlist_id}/tracks"
    headers = {"Authorization": "Bearer " + token}

    result = get(url,headers=headers)
    json_result = result.json()["items"]

    return json_result

import sys

if len(sys.argv) < 2:
    print("Please provide a playlist ID")
    sys.exit(1)

playlist_id = sys.argv[1]
token = get_token()
result = find_songs(token, playlist_id)

for idx,songs in enumerate(result):
    track = songs["track"]
    artists_name = track["artists"][0]["name"]
    print(f"{idx+1}. {track['name']}")
    yt_url = "https://www.youtube.com/watch?v=" + get_yt_link(f"{track['name']} {artists_name}")
    ydl_opts = {
    'format': 'bestaudio/best',
    'outtmpl': os.path.join(songs_dir, f'{sanitize_filename(track["name"])}.%(ext)s'),
    'quiet': False,
    'noplaylist': True,
    'postprocessors': [{
        'key': 'FFmpegExtractAudio',
        'preferredcodec': 'mp3',
        'preferredquality': '192',
    }],
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([yt_url])
    except Exception as e:
        print(f"Failed to download {track_name}: {e}")


