import { HttpService } from '@nestjs/axios';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WeatherApiService {
  private readonly baseUrl = 'https://api.open-meteo.com/v1/forecast';

  constructor(private readonly httpService: HttpService) {}

  async getCityWeather(city: string = 'tehran') {
    const location = this.getCityLoc(city);

    const url =
      `${this.baseUrl}?latitude=${location.lat}` +
      `&longitude=${location.lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code`;

    try {
      const { data } = await firstValueFrom(this.httpService.get(url));

      return {
        city: city,
        latitude: location.lat,
        longitude: location.lon,
        temperature: data.current.temperature_2m,
        feelsLike: data.current.apparent_temperature,
        humidity: data.current.relative_humidity_2m,
        windSpeed: data.current.wind_speed_10m,
        weatherCode: data.current.weather_code,
        time: data.current.time,
      };
    } catch (error) {
      console.error(error.response?.data || error.message);
      throw new InternalServerErrorException('Unable to fetch weather data.');
    }
  }

  private getCityLoc(city: string) {
    const cities = {
      tehran: {
        lat: 35.6892,
        lon: 51.389,
      },
      kashan: {
        lat: 33.985,
        lon: 51.409,
      },
      isfahan: {
        lat: 32.6546,
        lon: 51.668,
      },
      shiraz: {
        lat: 29.5918,
        lon: 52.5837,
      },
      mashhad: {
        lat: 36.2605,
        lon: 59.6168,
      },
      tabriz: {
        lat: 38.0962,
        lon: 46.2738,
      },
      qom: {
        lat: 34.6416,
        lon: 50.8746,
      },
      ahvaz: {
        lat: 31.3183,
        lon: 48.6706,
      },
      rasht: {
        lat: 37.2808,
        lon: 49.5832,
      },
      yazd: {
        lat: 31.8974,
        lon: 54.3569,
      },
    };

    const location = cities[city.toLowerCase()];

    if (!location) {
      throw new BadRequestException(`City '${city}' is not supported.`);
    }

    return location;
  }
}

// import { HttpService } from '@nestjs/axios';
// import { Injectable } from '@nestjs/common';
// import { firstValueFrom } from 'rxjs';

// @Injectable()
// export class WeatherApiService {
//   private readonly baseUrlV1 = 'http://api.waqi.info/feed';
//   private readonly baseUrlV2 = 'https://one-api.ir/weather';

//   constructor(private readonly httpService: HttpService) {}

//   async getCityDataV1(city: string = 'tehran') {
//     const url = `${this.baseUrlV1}/${city}/?token=demo`;

//     try {
//       const response = await firstValueFrom(this.httpService.get(url));
//       const data = response.data;

//       const temperature = data?.data?.iaqi?.t?.v ?? null;

//       return {
//         city: data?.data?.city?.name,
//         temperature,
//         dominantPollutant: data?.data?.dominentPol,
//         time: data?.data?.time?.s,
//       };
//     } catch (error) {
//       console.error('Error fetching air quality data:', error.message);
//       throw new Error('Failed to fetch air quality data');
//     }
//   }

//   async getCityDataV2(city: string = 'tehran') {
//     const location = this.getCityLoc(city);
//     const url = `${this.baseUrlV2}/?token=277542:67442f8616368&action=currentbylocation&lat=${location.lat}&long=${location.long}`;

//     try {
//       const response = await firstValueFrom(this.httpService.get(url));
//       const data = response.data;

//       return data.result;
//     } catch (error) {
//       console.error('Error fetching air quality data:', error.message);
//       throw new Error('Failed to fetch air quality data');
//     }
//   }

//   private getCityLoc(city: string) {
//     if (city == 'kashan') {
//       return {
//         lat: 33.962567,
//         long: 51.440891,
//       };
//     } else if (city == 'tehran') {
//       return {
//         lat: 35.669247,
//         long: 51.390703,
//       };
//     }
//   }
// }
